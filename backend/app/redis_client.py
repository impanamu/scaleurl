
import os

import redis

REDIS_CACHE_ENABLED = (
    os.getenv("REDIS_CACHE_ENABLED", "true").lower() == "true"
)

redis_client = redis.Redis(
    host=os.getenv("REDIS_HOST", "127.0.0.1"),
    port=int(os.getenv("REDIS_PORT", "6379")),
    db=0,
    decode_responses=True,
)


def check_redis_connection() -> bool:
    return redis_client.ping()
