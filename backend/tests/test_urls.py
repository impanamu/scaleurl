
import json
from datetime import UTC, datetime, timedelta

import pytest
from app.database import engine
from app.main import app, get_db
from app.models import URL, Base, ClickEvent, User
from fastapi.testclient import TestClient
from redis.exceptions import RedisError
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

TEST_DATABASE_URL = engine.url.set(database="scaleurl_test")

test_engine = create_engine(
    TEST_DATABASE_URL,
    pool_pre_ping=True,
)

TestSessionLocal = sessionmaker(
    bind=test_engine,
    autoflush=False,
    autocommit=False,
)


def override_get_db():
    db = TestSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture()
def client():
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()
        Base.metadata.drop_all(bind=test_engine)


@pytest.fixture()
def auth_headers(client):
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "impana@example.com",
            "password": "ScaleURL@123",
        },
    )

    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": "impana@example.com",
            "password": "ScaleURL@123",
        },
    )

    token = response.json()["access_token"]

    return {
        "Authorization": f"Bearer {token}"
    }


def test_health_endpoint(client):
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_cache_stats_without_token_returns_401(client):
    response = client.get("/api/v1/cache/stats")

    assert response.status_code == 401


def test_cache_stats_with_token_returns_200(client, auth_headers):
    response = client.get(
        "/api/v1/cache/stats",
        headers=auth_headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert "cache_hits" in data
    assert "cache_misses" in data
    assert "cache_hit_rate" in data

def test_user_registration(client):
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "newuser@example.com",
            "password": "Password@123",
        },
    )

    assert response.status_code == 201
    assert response.json()["email"] == "newuser@example.com"
    assert "hashed_password" not in response.json()


def test_duplicate_registration_returns_409(client):
    payload = {
        "email": "newuser@example.com",
        "password": "Password@123",
    }

    first_response = client.post(
        "/api/v1/auth/register",
        json=payload,
    )

    second_response = client.post(
        "/api/v1/auth/register",
        json=payload,
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409


def test_user_login(client):
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "login@example.com",
            "password": "Password@123",
        },
    )

    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": "login@example.com",
            "password": "Password@123",
        },
    )

    assert response.status_code == 200
    assert response.json()["access_token"]
    assert response.json()["token_type"] == "bearer"


def test_login_with_wrong_password_returns_401(client):
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "login@example.com",
            "password": "Password@123",
        },
    )

    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": "login@example.com",
            "password": "WrongPassword@123",
        },
    )

    assert response.status_code == 401


def test_create_short_url(client, auth_headers):
    response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://www.python.org/"},
        headers=auth_headers,
    )

    assert response.status_code == 201

    data = response.json()
    assert data["short_code"]
    assert data["original_url"] == "https://www.python.org/"
    assert data["short_url"].endswith("/" + data["short_code"])


def test_create_url_without_token_returns_401(client):
    response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://www.python.org/"},
    )

    assert response.status_code in (401, 403)


def test_list_only_authenticated_users_urls(client, auth_headers):
    response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://www.python.org/"},
        headers=auth_headers,
    )

    assert response.status_code == 201

    list_response = client.get(
        "/api/v1/urls",
        headers=auth_headers,
    )

    assert list_response.status_code == 200
    assert len(list_response.json()) == 1


def test_redirect_to_original_url(client, auth_headers):
    create_response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://www.python.org/"},
        headers=auth_headers,
    )

    assert create_response.status_code == 201

    short_code = create_response.json()["short_code"]

    response = client.get(
        f"/{short_code}",
        follow_redirects=False,
    )

    assert response.status_code == 307
    assert response.headers["location"] == "https://www.python.org/"


def test_unknown_short_code_returns_404(client):
    response = client.get("/this-code-does-not-exist")

    assert response.status_code == 404
    assert response.json()["detail"] == "Short URL not found."


def test_invalid_url_is_rejected(client, auth_headers):
    response = client.post(
        "/api/v1/urls",
        json={"original_url": "not-a-valid-url"},
        headers=auth_headers,
    )

    assert response.status_code == 422


def test_duplicate_short_code_is_retried(
    client,
    auth_headers,
    monkeypatch,
):
    from app import main

    first_response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://www.python.org/"},
        headers=auth_headers,
    )

    assert first_response.status_code == 201

    existing_code = first_response.json()["short_code"]
    generated_codes = iter([existing_code, "retry42"])

    monkeypatch.setattr(
        main,
        "generate_short_code",
        lambda length=7: next(generated_codes),
    )

    response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://fastapi.tiangolo.com/"},
        headers=auth_headers,
    )

    assert response.status_code == 201
    assert response.json()["short_code"] == "retry42"


def test_expired_short_url_returns_410(client, auth_headers):
    registration = client.post(
        "/api/v1/auth/register",
        json={
            "email": "expired@example.com",
            "password": "Password@123",
        },
    )
    assert registration.status_code == 201

    login = client.post(
        "/api/v1/auth/login",
        json={
            "email": "expired@example.com",
            "password": "Password@123",
        },
    )

    user_id = login.json()["access_token"]

    from app.security import decode_access_token

    user_id = int(decode_access_token(user_id)["sub"])

    now = datetime.now(UTC)

    db = TestSessionLocal()
    try:
        expired_url = URL(
            short_code="expired1",
            original_url="https://www.python.org/",
            created_at=now - timedelta(days=1),
            expires_at=now - timedelta(minutes=1),
            user_id=user_id,
        )

        db.add(expired_url)
        db.commit()
    finally:
        db.close()

    response = client.get(
        "/expired1",
        follow_redirects=False,
    )

    assert response.status_code == 410
    assert response.json()["detail"] == "This short URL has expired."


def test_past_expiration_is_rejected(client, auth_headers):
    response = client.post(
        "/api/v1/urls",
        json={
            "original_url": "https://www.python.org/",
            "expires_at": "2020-01-01T00:00:00Z",
        },
        headers=auth_headers,
    )

    assert response.status_code == 422


def test_delete_short_url(client, auth_headers):
    create_response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://www.python.org/"},
        headers=auth_headers,
    )

    assert create_response.status_code == 201

    short_code = create_response.json()["short_code"]

    delete_response = client.delete(
        f"/api/v1/urls/{short_code}",
        headers=auth_headers,
    )

    assert delete_response.status_code == 200
    assert delete_response.json()["short_code"] == short_code

    redirect_response = client.get(
        f"/{short_code}",
        follow_redirects=False,
    )

    assert redirect_response.status_code == 404


def test_delete_unknown_short_url_returns_404(client, auth_headers):
    response = client.delete(
        "/api/v1/urls/unknown123",
        headers=auth_headers,
    )

    assert response.status_code == 404


def test_user_cannot_access_another_users_url(client):
    # Register and log in the first user.
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "user1@example.com",
            "password": "Password@123",
        },
    )

    login1 = client.post(
        "/api/v1/auth/login",
        json={
            "email": "user1@example.com",
            "password": "Password@123",
        },
    )

    headers1 = {
        "Authorization": f"Bearer {login1.json()['access_token']}"
    }

    # First user creates a URL.
    create_response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://www.python.org/"},
        headers=headers1,
    )

    short_code = create_response.json()["short_code"]

    # Register and log in the second user.
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "user2@example.com",
            "password": "Password@123",
        },
    )

    login2 = client.post(
        "/api/v1/auth/login",
        json={
            "email": "user2@example.com",
            "password": "Password@123",
        },
    )

    headers2 = {
        "Authorization": f"Bearer {login2.json()['access_token']}"
    }

    # Second user must not retrieve the first user's URL.
    get_response = client.get(
        f"/api/v1/urls/{short_code}",
        headers=headers2,
    )

    assert get_response.status_code == 404

    # Second user must not delete the first user's URL.
    delete_response = client.delete(
        f"/api/v1/urls/{short_code}",
        headers=headers2,
    )

    assert delete_response.status_code == 404


def test_redis_cache_miss_populates_cache(client, auth_headers, monkeypatch):
    from app import main

    create_response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://www.python.org/"},
        headers=auth_headers,
    )

    short_code = create_response.json()["short_code"]

    # Simulate a cache miss.
    monkeypatch.setattr(main.redis_client, "get", lambda key: None)

    cache_calls = []

    def mock_set(key, value, ex):
        cache_calls.append((key, json.loads(value), ex))
        return True

    monkeypatch.setattr(main.redis_client, "set", mock_set)

    response = client.get(
        f"/{short_code}",
        follow_redirects=False,
    )

    assert response.status_code == 307
    assert response.headers["location"] == "https://www.python.org/"
    assert len(cache_calls) == 1
    assert cache_calls[0][0] == f"url:{short_code}"
    assert cache_calls[0][1]["original_url"] == "https://www.python.org/"
    assert cache_calls[0][1]["url_id"] == create_response.json()["id"]
    url_id = create_response.json()["id"]
    db = TestSessionLocal()
    try:
        click_count = (
            db.query(ClickEvent)
            .filter(ClickEvent.url_id == url_id)
            .count()
        )
        assert click_count == 1
    finally:
        db.close()

def test_url_analytics_returns_correct_click_count(
    client, auth_headers, monkeypatch
):
    from app import main

    # Create a short URL.
    create_response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://www.python.org/"},
        headers=auth_headers,
    )

    url_id = create_response.json()["id"]
    short_code = create_response.json()["short_code"]

    # Simulate Redis cache misses.
    monkeypatch.setattr(
        main.redis_client,
        "get",
        lambda key: None,
    )
    monkeypatch.setattr(
        main.redis_client,
        "set",
        lambda key, value, ex: True,
    )

    # Generate three clicks.
    for _ in range(3):
        response = client.get(
            f"/{short_code}",
            follow_redirects=False,
        )
        assert response.status_code == 307

    # Retrieve analytics.
    analytics_response = client.get(
        f"/api/v1/urls/{short_code}/analytics",
        headers=auth_headers,
    )

    assert analytics_response.status_code == 200
    assert analytics_response.json()["total_clicks"] == 3

def test_analytics_overview_returns_correct_counts(
    client, auth_headers, monkeypatch
):
    from app import main

    # Create two short URLs.
    first_url = client.post(
        "/api/v1/urls",
        json={"original_url": "https://www.python.org/"},
        headers=auth_headers,
    ).json()

    second_url = client.post(
        "/api/v1/urls",
        json={"original_url": "https://fastapi.tiangolo.com/"},
        headers=auth_headers,
    ).json()

    # Simulate Redis cache misses.
    monkeypatch.setattr(
        main.redis_client,
        "get",
        lambda key: None,
    )
    monkeypatch.setattr(
        main.redis_client,
        "set",
        lambda key, value, ex: True,
    )

    # Generate three clicks on the first URL.
    for _ in range(3):
        client.get(
            f"/{first_url['short_code']}",
            follow_redirects=False,
        )

    # Generate two clicks on the second URL.
    for _ in range(2):
        client.get(
            f"/{second_url['short_code']}",
            follow_redirects=False,
        )

    response = client.get(
        "/api/v1/analytics/overview",
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert response.json() == {
        "total_urls": 2,
        "total_clicks": 5,
    }

def test_user_cannot_access_another_users_url_analytics(client):
    # Register the first user.
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "user1@example.com",
            "password": "Password@123",
        },
    )

    login1 = client.post(
        "/api/v1/auth/login",
        json={
            "email": "user1@example.com",
            "password": "Password@123",
        },
    )

    headers1 = {
        "Authorization": f"Bearer {login1.json()['access_token']}"
    }

    # First user creates a URL.
    create_response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://www.python.org/"},
        headers=headers1,
    )

    short_code = create_response.json()["short_code"]

    # Register the second user.
    client.post(
        "/api/v1/auth/register",
        json={
            "email": "user2@example.com",
            "password": "Password@123",
        },
    )

    login2 = client.post(
        "/api/v1/auth/login",
        json={
            "email": "user2@example.com",
            "password": "Password@123",
        },
    )

    headers2 = {
        "Authorization": f"Bearer {login2.json()['access_token']}"
    }

    # Second user attempts to access the first user's analytics.
    response = client.get(
        f"/api/v1/urls/{short_code}/analytics",
        headers=headers2,
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Short URL not found."




def test_redis_cache_hit_returns_cached_url(client, auth_headers, monkeypatch):
    from app import main

    create_response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://www.python.org/"},
        headers=auth_headers,
    )

    assert create_response.status_code == 201

    url_id = create_response.json()["id"]
    short_code = create_response.json()["short_code"]

    # Return cached data that differs from the database URL.
    cached_data = json.dumps({
        "url_id": url_id,
        "original_url": "https://fastapi.tiangolo.com/",
        "expires_at": None,
    })

    monkeypatch.setattr(
        main.redis_client,
        "get",
        lambda key: cached_data,
    )

    response = client.get(
        f"/{short_code}",
        follow_redirects=False,
    )

    assert response.status_code == 307
    assert response.headers["location"] == "https://fastapi.tiangolo.com/"

    # Verify that the click was recorded.
    db = TestSessionLocal()
    try:
        click_count = (
            db.query(ClickEvent)
            .filter(ClickEvent.url_id == url_id)
            .count()
        )
        assert click_count == 1
    finally:
        db.close()


def test_expired_cached_url_returns_410(client, monkeypatch):
    from app import main

    expired_time = datetime.now(UTC) - timedelta(minutes=5)

    cached_data = json.dumps({
        "original_url": "https://www.python.org/",
        "expires_at": expired_time.isoformat(),
    })

    deleted_keys = []

    monkeypatch.setattr(
        main.redis_client,
        "get",
        lambda key: cached_data,
    )

    monkeypatch.setattr(
        main.redis_client,
        "delete",
        lambda key: deleted_keys.append(key),
    )

    response = client.get(
        "/expired-cache",
        follow_redirects=False,
    )

    assert response.status_code == 410
    assert response.json()["detail"] == "This short URL has expired."
    assert "url:expired-cache" in deleted_keys


def test_redis_unavailable_falls_back_to_postgres(
    client,
    auth_headers,
    monkeypatch,
):
    from app import main

    create_response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://www.python.org/"},
        headers=auth_headers,
    )

    short_code = create_response.json()["short_code"]

    def mock_get(key):
        raise RedisError("Redis is unavailable")

    def mock_set(key, value, ex):
        raise RedisError("Redis is unavailable")

    monkeypatch.setattr(main.redis_client, "get", mock_get)
    monkeypatch.setattr(main.redis_client, "set", mock_set)

    response = client.get(
        f"/{short_code}",
        follow_redirects=False,
    )

    assert response.status_code == 307
    assert response.headers["location"] == "https://www.python.org/"



def test_delete_url_when_redis_is_unavailable(
    client,
    auth_headers,
    monkeypatch,
):
    from app import main

    # Create a short URL.
    create_response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://www.python.org/"},
        headers=auth_headers,
    )


    short_code = create_response.json()["short_code"]

    # Simulate Redis being unavailable.
    def mock_delete(key):
        raise RedisError("Redis is unavailable")

    monkeypatch.setattr(
        main.redis_client,
        "delete",
        mock_delete,
    )

    # Attempt to delete the URL.
    delete_response = client.delete(
        f"/api/v1/urls/{short_code}",
        headers=auth_headers,
    )

    assert delete_response.status_code == 503

    # Verify that the URL still exists in PostgreSQL.
    list_response = client.get(
        "/api/v1/urls",
        headers=auth_headers,
    )

    assert list_response.status_code == 200
    assert any(
        url["short_code"] == short_code
        for url in list_response.json()
    )

def test_rate_limit_rejects_11th_url_creation(client, auth_headers):
    for i in range(10):
        response = client.post(
            "/api/v1/urls",
            json={"original_url": f"https://example.com/{i}"},
            headers=auth_headers,
        )
        assert response.status_code == 201

    response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://example.com/11"},
        headers=auth_headers,
    )

    assert response.status_code == 429
    assert response.json()["detail"] == (
        "Rate limit exceeded. Try again after 60 seconds."
    )


def test_rate_limit_resets_after_window_expires(client, auth_headers):
    from app.redis_client import redis_client
    from app.security import decode_access_token

    token = auth_headers["Authorization"].split(" ")[1]
    user_id = int(decode_access_token(token)["sub"])

    redis_key = f"rate_limit:create_url:{user_id}"

    # Make 10 successful requests.
    for i in range(10):
        response = client.post(
            "/api/v1/urls",
            json={"original_url": f"https://example.com/{i}"},
            headers=auth_headers,
        )
        assert response.status_code == 201

    # The 11th request should be rejected.
    response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://example.com/11"},
        headers=auth_headers,
    )
    assert response.status_code == 429

    # Simulate expiration of the 60-second window.
    redis_client.expire(redis_key, 0)

    # A new request should now succeed.
    response = client.post(
        "/api/v1/urls",
        json={"original_url": "https://example.com/12"},
        headers=auth_headers,
    )

    assert response.status_code == 201

def test_expired_url_does_not_record_click(client, monkeypatch):
    from app import main

    expired_time = datetime.now(UTC) - timedelta(minutes=5)

    # Create an expired URL directly in the test database.
    db = TestSessionLocal()
    try:
        user = User(
            email="expired@example.com",
            hashed_password="hashed_password",
            created_at=datetime.now(UTC),
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        expired_url = URL(
            short_code="expired123",
            original_url="https://www.python.org/",
            created_at=datetime.now(UTC) - timedelta(days=1),
            expires_at=expired_time,
            user_id=user.id,
        )
        db.add(expired_url)
        db.commit()
        db.refresh(expired_url)

        url_id = expired_url.id
    finally:
        db.close()

    # Simulate a Redis cache miss.
    monkeypatch.setattr(
        main.redis_client,
        "get",
        lambda key: None,
    )

    response = client.get(
        "/expired123",
        follow_redirects=False,
    )

    assert response.status_code == 410

    # Verify that no click event was recorded.
    db = TestSessionLocal()
    try:
        click_count = (
            db.query(ClickEvent)
            .filter(ClickEvent.url_id == url_id)
            .count()
        )
        assert click_count == 0
    finally:
        db.close()
