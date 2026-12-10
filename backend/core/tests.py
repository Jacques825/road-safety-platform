from django.test import TestCase
from django.urls import reverse


class HealthEndpointTests(TestCase):
    def test_reports_ok_when_database_is_reachable(self):
        response = self.client.get(reverse("core:health"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok", "database": "ok"})

    def test_is_public(self):
        # No login: the health check must not require authentication.
        response = self.client.get(reverse("core:health"))
        self.assertNotIn(response.status_code, (401, 403))
