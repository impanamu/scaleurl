import json
import secrets
import string
from datetime import UTC, datetime, timedelta

from app.database import SessionLocal
from app.models import URL, ClickEvent, User
from app.rate_limiter import check_rate_limit
from app.redis_client import REDIS_CACHE_ENABLED, redis_client
from app.schemas import (
    TokenResponse,
    UserLogin,
    UserProfileResponse,
    UserRegister,
    UserResponse,
)
from app.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from fastapi import Depends, FastAPI, HTTPException, Query, Request, status
from fastapi.responses import RedirectResponse
from prometheus_fastapi_instrumentator import Instrumentator
from pydantic import BaseModel, HttpUrl, field_validator
from redis.exceptions import RedisError
from sqlalchemy import Date, cast, func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

app = FastAPI(
    title="ScaleURL API",
    version="1.0.0",
)
Instrumentator().instrument(app).expose(app)
print("REDIS CACHE ENABLED:", REDIS_CACHE_ENABLED)
# Redis cache statistics
cache_hits = 0
cache_misses = 0


class URLCreate(BaseModel):
    original_url: HttpUrl
    expires_at: datetime | None = None

    @field_validator("expires_at")
    @classmethod
    def validate_expiration(cls, value: datetime | None):
        if value is not None:
            if value.tzinfo is None or value.utcoffset() is None:
                raise ValueError(
                    "Expiration time must include a timezone."
                )

            if value <= datetime.now(UTC):
                raise ValueError(
                    "Expiration time must be in the future."
                )

        return value


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_authenticated_user(
    user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    user = db.query(User).filter(User.id == user_id).first()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return user


def generate_short_code(length: int = 7) -> str:
    alphabet = string.ascii_letters + string.digits
    return "".join(
        secrets.choice(alphabet) for _ in range(length)
    )


def build_short_url(request: Request, short_code: str) -> str:
    base_url = str(request.base_url).rstrip("/")
    return f"{base_url}/{short_code}"


@app.get("/api/v1/health")
def health_check():
    return {
        "status": "healthy",
        "service": "scaleurl-api",
    }


@app.post(
    "/api/v1/auth/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_user(
    payload: UserRegister,
    db: Session = Depends(get_db),
):
    existing_user = (
        db.query(User)
        .filter(User.email == payload.email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        email=payload.email,
        hashed_password=hash_password(payload.password),
        created_at=datetime.now(UTC),
    )

    db.add(user)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    db.refresh(user)

    return user


@app.post(
    "/api/v1/auth/login",
    response_model=TokenResponse,
)
def login_user(
    payload: UserLogin,
    db: Session = Depends(get_db),
):
    user = (
        db.query(User)
        .filter(User.email == payload.email)
        .first()
    )

    if user is None or not verify_password(
        payload.password,
        user.hashed_password,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(user.id)

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }


@app.get(
    "/api/v1/auth/me",
    response_model=UserProfileResponse,
)
def get_current_user_profile(
    current_user: User = Depends(get_authenticated_user),
):
    return current_user


@app.get("/api/v1/cache/stats")
def get_cache_stats(
    current_user: User = Depends(get_authenticated_user),
):
    total_requests = cache_hits + cache_misses

    hit_rate = (
        (cache_hits / total_requests) * 100
        if total_requests > 0
        else 0
    )

    return {
        "cache_hits": cache_hits,
        "cache_misses": cache_misses,
        "cache_hit_rate": round(hit_rate, 2),
    }


@app.post("/api/v1/urls", status_code=status.HTTP_201_CREATED)
def create_short_url(
    payload: URLCreate,
    request: Request,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    check_rate_limit(current_user.id)

    for _ in range(5):
        short_code = generate_short_code()

        url_record = URL(
            short_code=short_code,
            original_url=str(payload.original_url),
            created_at=datetime.now(UTC),
            expires_at=payload.expires_at,
            user_id=current_user.id,
        )

        db.add(url_record)

        try:
            db.commit()
        except IntegrityError:
            db.rollback()
            continue

        db.refresh(url_record)

        return {
            "id": url_record.id,
            "short_code": url_record.short_code,
            "original_url": url_record.original_url,
            "short_url": build_short_url(
                request, url_record.short_code
            ),
            "created_at": url_record.created_at,
            "expires_at": url_record.expires_at,
        }

    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="Could not generate a unique short code. Please try again.",
    )


@app.get("/api/v1/urls")
def get_all_urls(
    request: Request,
    db: Session = Depends(get_db),  # noqa: B008
    current_user: User = Depends(get_authenticated_user),  # noqa: B008
):
    results = (
        db.query(URL, func.count(ClickEvent.id).label("total_clicks"))
        .outerjoin(ClickEvent, URL.id == ClickEvent.url_id)
        .filter(URL.user_id == current_user.id)
        .group_by(URL.id)
        .order_by(URL.created_at.desc())
        .all()
    )

    return [
        {
            "id": url.id,
            "short_code": url.short_code,
            "original_url": url.original_url,
            "short_url": build_short_url(request, url.short_code),
            "created_at": url.created_at,
            "expires_at": url.expires_at,
            "total_clicks": total_clicks,
        }
        for url, total_clicks in results
    ]


@app.get("/api/v1/urls/{short_code}")
def get_url_by_code(
    short_code: str,
    request: Request,
    db: Session = Depends(get_db),  # noqa: B008
    current_user: User = Depends(get_authenticated_user),  # noqa: B008
):
    url = (
        db.query(URL)
        .filter(
            URL.short_code == short_code,
            URL.user_id == current_user.id,
        )
        .first()
    )

    if url is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Short URL not found.",
        )

    return {
        "id": url.id,
        "short_code": url.short_code,
        "original_url": url.original_url,
        "short_url": build_short_url(request, url.short_code),
        "created_at": url.created_at,
        "expires_at": url.expires_at,
    }


@app.get("/api/v1/urls/{short_code}/analytics")
def get_url_analytics(
    short_code: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    url = (
        db.query(URL)
        .filter(
            URL.short_code == short_code,
            URL.user_id == current_user.id,
        )
        .first()
    )

    if url is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Short URL not found.",
        )

    total_clicks = (
        db.query(ClickEvent)
        .filter(ClickEvent.url_id == url.id)
        .count()
    )

    return {
        "short_code": url.short_code,
        "original_url": url.original_url,
        "total_clicks": total_clicks,
    }


@app.get("/api/v1/analytics/overview")
def get_analytics_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
    include_active: bool = False,
):
    total_urls = (
        db.query(URL)
        .filter(URL.user_id == current_user.id)
        .count()
    )

    total_clicks = (
        db.query(ClickEvent)
        .join(URL, ClickEvent.url_id == URL.id)
        .filter(URL.user_id == current_user.id)
        .count()
    )

    data = {
        "total_urls": total_urls,
        "total_clicks": total_clicks,
    }

    if include_active:
        active_links = (
            db.query(URL)
            .filter(
                URL.user_id == current_user.id,
                (URL.expires_at.is_(None)) | (URL.expires_at > datetime.now(UTC)),
            )
            .count()
        )
        data["active_links"] = active_links

    return data


@app.get("/api/v1/analytics/clicks-over-time")
def get_clicks_over_time(
    range_param: str = Query("7d", alias="range"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    days = 7
    if range_param == "30d":
        days = 30
    elif range_param == "90d":
        days = 90

    now = datetime.now(UTC)
    start_date = (now - timedelta(days=days - 1)).replace(
        hour=0, minute=0, second=0, microsecond=0
    )

    events = (
        db.query(ClickEvent.clicked_at)
        .join(URL, ClickEvent.url_id == URL.id)
        .filter(
            URL.user_id == current_user.id,
            ClickEvent.clicked_at >= start_date,
        )
        .all()
    )

    counts_by_date = {}
    for (clicked_at,) in events:
        if clicked_at:
            if hasattr(clicked_at, "date"):
                d = clicked_at.date()
            else:
                d = datetime.fromisoformat(str(clicked_at)).date()
            counts_by_date[d] = counts_by_date.get(d, 0) + 1

    # Generate continuous daily sequence
    data = []
    today = now.date()
    for i in range(days - 1, -1, -1):
        day = today - timedelta(days=i)
        day_str = day.strftime("%b %d")
        data.append({
            "date": day_str,
            "raw_date": day.isoformat(),
            "clicks": counts_by_date.get(day, 0),
        })

    return {
        "range": range_param,
        "data": data,
    }


@app.get("/api/v1/analytics/top-urls")
def get_top_performing_urls(
    request: Request,
    limit: int = 5,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    results = (
        db.query(URL, func.count(ClickEvent.id).label("total_clicks"))
        .outerjoin(ClickEvent, URL.id == ClickEvent.url_id)
        .filter(URL.user_id == current_user.id)
        .group_by(URL.id)
        .order_by(func.count(ClickEvent.id).desc(), URL.created_at.desc())
        .limit(limit)
        .all()
    )

    return [
        {
            "id": url.id,
            "short_code": url.short_code,
            "original_url": url.original_url,
            "short_url": build_short_url(request, url.short_code),
            "created_at": url.created_at,
            "expires_at": url.expires_at,
            "total_clicks": total_clicks,
        }
        for url, total_clicks in results
    ]


@app.delete("/api/v1/urls/{short_code}")
def delete_url(
    short_code: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_authenticated_user),
):
    url = (
        db.query(URL)
        .filter(
            URL.short_code == short_code,
            URL.user_id == current_user.id,
        )
        .first()
    )

    if url is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Short URL not found.",
        )

    # 1. Invalidate the Redis cache first.
    try:
        redis_client.delete(f"url:{short_code}")
    except RedisError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="URL deletion is temporarily unavailable. Please try again.",
        )

    # 2. Delete the URL from PostgreSQL.
    try:
        db.delete(url)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return {
        "message": "Short URL deleted successfully.",
        "short_code": short_code,
    }


@app.get("/{short_code}")
def redirect_to_original_url(
    short_code: str,
    db: Session = Depends(get_db),
):
    global cache_hits, cache_misses


    cache_key = f"url:{short_code}"
    cached_data = None

    if REDIS_CACHE_ENABLED:
        try:
            cached_data = redis_client.get(cache_key)

            if cached_data:
                cache_hits += 1
            else:
                cache_misses += 1

        except RedisError:
            cached_data = None

    # 2. Handle cache hit.
    if cached_data:
        cached_url = json.loads(cached_data)

        expires_at = cached_url["expires_at"]

        if expires_at is not None:
            expiration_time = datetime.fromisoformat(expires_at)

            if expiration_time <= datetime.now(UTC):
                try:
                    redis_client.delete(cache_key)
                except RedisError:
                    pass

                raise HTTPException(
                    status_code=status.HTTP_410_GONE,
                    detail="This short URL has expired.",
                )

        click_event = ClickEvent(
            url_id=cached_url["url_id"]
        )

        db.add(click_event)
        db.commit()

        return RedirectResponse(
            url=cached_url["original_url"],
            status_code=status.HTTP_307_TEMPORARY_REDIRECT,
        )

    # 3. Query PostgreSQL.
    url_record = (
        db.query(URL)
        .filter(URL.short_code == short_code)
        .first()
    )

    if url_record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Short URL not found.",
        )

    # 4. Check expiration.
    if (
        url_record.expires_at is not None
        and url_record.expires_at <= datetime.now(UTC)
    ):
        raise HTTPException(
            status_code=status.HTTP_410_GONE,
            detail="This short URL has expired.",
        )
    # Record the click.
    click_event = ClickEvent(
        url_id=url_record.id
    )

    db.add(click_event)
    db.commit()

    # 5. Cache the result only if caching is enabled.
    if REDIS_CACHE_ENABLED:
        cached_data = {
            "url_id": url_record.id,
            "original_url": str(url_record.original_url),
            "expires_at": (
                url_record.expires_at.isoformat()
                if url_record.expires_at is not None
                else None
            ),
        }

        if url_record.expires_at is not None:
            remaining_seconds = int(
                (url_record.expires_at - datetime.now(UTC)).total_seconds()
            )
            cache_ttl = max(1, remaining_seconds)
        else:
            cache_ttl = 3600

        try:
            redis_client.set(
                cache_key,
                json.dumps(cached_data),
                ex=cache_ttl,
            )
        except RedisError:
            pass

    # 6. Redirect using PostgreSQL data.
    return RedirectResponse(
        url=str(url_record.original_url),
        status_code=status.HTTP_307_TEMPORARY_REDIRECT,
    )
