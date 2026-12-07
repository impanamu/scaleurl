import pytest
from app.redis_client import redis_client


@pytest.fixture(autouse=True)
def reset_rate_limit_counters():
    keys = list(redis_client.scan_iter("rate_limit:create_url:*"))

    if keys:
        redis_client.delete(*keys)

    yield

    keys = list(redis_client.scan_iter("rate_limit:create_url:*"))

    if keys:
        redis_client.delete(*keys)