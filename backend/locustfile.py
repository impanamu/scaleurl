
import os

from locust import HttpUser, between, task

SHORT_CODE = os.getenv("SHORT_CODE", "L9iDYy5")


class ScaleURLUser(HttpUser):
    wait_time = between(0.1, 0.5)

    @task
    def redirect_short_url(self):
        self.client.get(
            f"/{SHORT_CODE}",
            name="/{short_code}",
            allow_redirects=False,
        )
