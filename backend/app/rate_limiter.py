from app.redis_client import redis_client
from fastapi import HTTPException, status
from redis.exceptions import RedisError

RATE_LIMIT = 10
RATE_LIMIT_WINDOW = 60


def check_rate_limit(user_id: int):
    redis_key = f"rate_limit:create_url:{user_id}"

    lua_script = """
    local current = redis.call("INCR", KEYS[1])

    if current == 1 then
        redis.call("EXPIRE", KEYS[1], ARGV[1])
    end

    local ttl = redis.call("TTL", KEYS[1])

    return {current, ttl}
    """

    try:
        request_count, ttl = redis_client.eval(
            lua_script,
            1,
            redis_key,
            RATE_LIMIT_WINDOW,
        )

    except RedisError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Rate limiting service is temporarily unavailable.",
        )

    if request_count > RATE_LIMIT:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded. Try again after 60 seconds.",
            headers={"Retry-After": str(max(ttl, 1))},
        )