
from collections import deque
from threading import Lock
from time import monotonic

from rest_framework.throttling import BaseThrottle


class GlobalAnalysisThrottle(BaseThrottle):
    """
    Temporary process-wide sliding-window limit.

    Allows 10 analysis requests per 60 seconds across
    requests handled by this Python process.
    """

    RATE_LIMIT = 10
    WINDOW_SECONDS = 60

    _request_times = deque()
    _lock = Lock()

    def allow_request(self, request, view):
        now = monotonic()

        with self._lock:
            # Remove requests outside the current time window.
            while (
                self._request_times
                and now - self._request_times[0] >= self.WINDOW_SECONDS
            ):
                self._request_times.popleft()

            if len(self._request_times) >= self.RATE_LIMIT:
                return False

            self._request_times.append(now)
            return True

    def wait(self):
        with self._lock:
            if len(self._request_times) < self.RATE_LIMIT:
                return 0

            remaining = (
                self._request_times[0]
                + self.WINDOW_SECONDS
                - monotonic()
            )

            return max(0, remaining)
