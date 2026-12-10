import re

from django.core import mail
from django.db import IntegrityError
from django.test import TestCase
from rest_framework.test import APIClient

from core.testing import APITestCase, make_user

from .models import User


class UserModelTests(TestCase):
    def test_create_user_with_email_and_hashed_password(self):
        user = User.objects.create_user(email="Amina@Example.RW", password="safe-pass-123")

        self.assertEqual(user.email, "amina@example.rw")
        self.assertEqual(user.role, User.Role.LEARNER)
        self.assertEqual(user.preferred_language, "rw")
        self.assertNotEqual(user.password, "safe-pass-123")  # stored as a hash
        self.assertTrue(user.check_password("safe-pass-123"))
        self.assertFalse(user.is_staff)

    def test_email_is_required(self):
        with self.assertRaises(ValueError):
            User.objects.create_user(email="", password="safe-pass-123")

    def test_emails_are_unique_regardless_of_case(self):
        User.objects.create_user(email="jean@example.rw", password="safe-pass-123")
        with self.assertRaises(IntegrityError):
            User.objects.create_user(email="JEAN@example.rw", password="safe-pass-123")

    def test_superuser_is_an_admin(self):
        admin = User.objects.create_superuser(email="admin@example.rw", password="safe-pass-123")

        self.assertTrue(admin.is_staff)
        self.assertTrue(admin.is_superuser)
        self.assertEqual(admin.role, User.Role.ADMIN)
        self.assertTrue(admin.is_platform_admin)
        self.assertTrue(admin.is_instructor)

    def test_learner_has_no_staff_capabilities(self):
        learner = User.objects.create_user(email="learner@example.rw", password="safe-pass-123")

        self.assertFalse(learner.is_instructor)
        self.assertFalse(learner.is_platform_admin)


class AuthFlowTests(APITestCase):
    def setUp(self):
        super().setUp()
        # Real browser behaviour: CSRF is checked.
        self.client = APIClient(enforce_csrf_checks=True)

    def _csrf(self):
        self.client.get("/api/auth/csrf/")
        return {"HTTP_X_CSRFTOKEN": self.client.cookies["csrftoken"].value}

    def _register(self, **overrides):
        payload = {"email": "Uwase@Example.rw", "password": "Kigali-road-2026", "first_name": "Uwase",
                   "track": "beginner", "preferred_language": "rw", "accept_terms": True, **overrides}
        return self.client.post("/api/auth/register/", payload, format="json", **self._csrf())

    def test_register_logs_in_and_sends_verification_email(self):
        response = self._register()

        self.assertEqual(response.status_code, 201, response.content)
        self.assertEqual(response.json()["email"], "uwase@example.rw")
        self.assertFalse(response.json()["email_verified"])
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn("Emeza", mail.outbox[0].subject)  # Kinyarwanda, the chosen language
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 200)

    def test_register_requires_and_records_consent(self):
        refused = self._register(accept_terms=False)
        self.assertEqual(refused.status_code, 400)
        self.assertIn("accept_terms", refused.json())

        self.assertEqual(self._register().status_code, 201)
        self.assertIsNotNone(User.objects.get(email="uwase@example.rw").terms_accepted_at)

    def test_register_without_csrf_token_is_refused(self):
        response = self.client.post("/api/auth/register/", {"email": "a@b.rw", "password": "x"}, format="json")
        self.assertEqual(response.status_code, 403)

    def test_register_rejects_weak_password_and_duplicate_email(self):
        self.assertEqual(self._register(password="12345678").status_code, 400)
        make_user(email="taken@example.rw")
        response = self._register(email="TAKEN@example.rw")
        self.assertEqual(response.status_code, 400)
        self.assertIn("email", response.json())

    def test_login_logout_cycle(self):
        user = make_user()
        headers = self._csrf()
        bad = self.client.post("/api/auth/login/", {"email": user.email, "password": "wrong"}, format="json",
                               **headers)
        self.assertEqual(bad.status_code, 400)
        self.assertEqual(bad.json()["code"], "invalid_credentials")

        good = self.client.post("/api/auth/login/", {"email": user.email.upper(), "password": "Safe-pass-123"},
                                format="json", **headers)
        self.assertEqual(good.status_code, 200)

        # Logging in rotates the CSRF token, so fetch the new one.
        self.assertEqual(self.client.post("/api/auth/logout/", **self._csrf()).status_code, 204)
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 403)

    def test_inactive_user_cannot_log_in(self):
        user = make_user(is_active=False)
        response = self.client.post("/api/auth/login/", {"email": user.email, "password": "Safe-pass-123"},
                                    format="json", **self._csrf())
        self.assertEqual(response.status_code, 400)

    def test_password_reset_flow(self):
        user = make_user()
        response = self.client.post("/api/auth/password/reset/", {"email": user.email}, format="json",
                                    **self._csrf())
        self.assertEqual(response.status_code, 200)
        uid, token = re.search(r"/reset-password/([^/]+)/(\S+)", mail.outbox[0].body).groups()

        response = self.client.post("/api/auth/password/reset/confirm/",
                                    {"uid": uid, "token": token, "new_password": "A-new-safe-pass-9"},
                                    format="json", **self._csrf())
        self.assertEqual(response.status_code, 200)
        user.refresh_from_db()
        self.assertTrue(user.check_password("A-new-safe-pass-9"))

        # The link cannot be used twice.
        again = self.client.post("/api/auth/password/reset/confirm/",
                                 {"uid": uid, "token": token, "new_password": "Another-pass-77"},
                                 format="json", **self._csrf())
        self.assertEqual(again.status_code, 400)

    def test_password_reset_does_not_reveal_unknown_emails(self):
        response = self.client.post("/api/auth/password/reset/", {"email": "nobody@example.rw"}, format="json",
                                    **self._csrf())
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(mail.outbox), 0)

    def test_email_verification(self):
        self._register()
        uid, token = re.search(r"/verify-email/([^/]+)/(\S+)", mail.outbox[0].body).groups()
        response = self.client.post("/api/auth/email/verify/", {"uid": uid, "token": token}, format="json",
                                    **self._csrf())
        self.assertEqual(response.status_code, 200)
        self.assertTrue(self.client.get("/api/auth/me/").json()["email_verified"])

    def test_profile_update_cannot_change_role(self):
        self._register()
        response = self.client.patch("/api/auth/me/", {"role": "admin", "track": "licensed_driver"},
                                     format="json", **self._csrf())
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["role"], "learner")
        self.assertEqual(response.json()["track"], "licensed_driver")

    def test_login_is_rate_limited(self):
        headers = self._csrf()
        statuses = [
            self.client.post("/api/auth/login/", {"email": "x@example.rw", "password": "nope"}, format="json",
                             **headers).status_code
            for _ in range(12)
        ]
        self.assertIn(429, statuses)
