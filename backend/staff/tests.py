from core.models import AuditLog
from core.testing import APITestCase, make_question, make_user
from subscriptions.models import SubscriptionPlan

QUESTION = {
    "difficulty": "easy",
    "is_active": True,
    "needs_review": False,
    "translations": [
        {"language": "en", "prompt": "What does a red light mean?", "explanation": "Stop.",
         "review_status": "approved"},
    ],
    "options": [
        {"is_correct": True, "translations": [{"language": "en", "text": "Stop", "review_status": "approved"}]},
        {"is_correct": False, "translations": [{"language": "en", "text": "Go", "review_status": "approved"}]},
    ],
}


class PermissionTests(APITestCase):
    def test_learners_cannot_use_management_api(self):
        self.login(make_user())
        for url in ("/api/manage/questions/", "/api/manage/lessons/", "/api/manage/users/", "/api/manage/stats/"):
            self.assertEqual(self.client.get(url).status_code, 403, url)

    def test_instructors_manage_content_but_not_users_or_money(self):
        self.login(make_user(role="instructor"))
        self.assertEqual(self.client.get("/api/manage/questions/").status_code, 200)
        self.assertEqual(self.client.get("/api/manage/overview/").status_code, 200)
        for url in ("/api/manage/users/", "/api/manage/payments/", "/api/manage/stats/", "/api/manage/audit-log/"):
            self.assertEqual(self.client.get(url).status_code, 403, url)

    def test_anonymous_is_refused(self):
        self.assertEqual(self.client.get("/api/manage/questions/").status_code, 403)


class QuestionManagementTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.instructor = self.login(make_user(role="instructor"))

    def test_create_question_with_options_and_audit(self):
        response = self.client.post("/api/manage/questions/", QUESTION, format="json")
        self.assertEqual(response.status_code, 201, response.content)
        data = response.json()
        self.assertEqual(len(data["options"]), 2)
        self.assertEqual(data["translations"][0]["reviewed_by"], self.instructor.id)
        entry = AuditLog.objects.get()
        self.assertEqual((entry.action, entry.actor), ("create", self.instructor))

    def test_two_correct_answers_are_refused(self):
        payload = {**QUESTION, "options": [dict(o, is_correct=True) for o in QUESTION["options"]]}
        self.assertEqual(self.client.post("/api/manage/questions/", payload, format="json").status_code, 400)

    def test_active_question_needs_valid_options(self):
        payload = {**QUESTION, "options": QUESTION["options"][:1]}
        response = self.client.post("/api/manage/questions/", payload, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("is_active", response.json())

    def test_used_question_answers_are_locked(self):
        question = make_question(correct=0, options=2)
        learner = make_user()
        self.client.force_authenticate(learner)
        self.client.post("/api/attempts/", {"question_count": 1}, format="json")
        self.login(self.instructor)

        options = [{"id": o.id, "is_correct": not o.is_correct,
                    "translations": [{"language": "en", "text": "x", "review_status": "approved"}]}
                   for o in question.options.all()]
        response = self.client.patch(f"/api/manage/questions/{question.id}/", {"options": options}, format="json")
        self.assertEqual(response.status_code, 400)

        reworded = [dict(o, is_correct=not o["is_correct"]) for o in options]
        response = self.client.patch(f"/api/manage/questions/{question.id}/", {"options": reworded}, format="json")
        self.assertEqual(response.status_code, 200, response.content)

        delete = self.client.delete(f"/api/manage/questions/{question.id}/")
        self.assertEqual(delete.status_code, 409)


class AdminTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.admin = self.login(make_user(role="admin"))
        self.plan = SubscriptionPlan.objects.create(code="premium-month", price_rwf=5000, duration_days=30)

    def test_recording_a_manual_payment_activates_premium(self):
        learner = make_user()
        response = self.client.post("/api/manage/payments/record-manual/", {
            "user": learner.id, "plan": self.plan.id, "amount_rwf": 5000, "reference": "RCPT-001",
            "payer_phone": "0788123456",
        }, format="json")
        self.assertEqual(response.status_code, 201, response.content)
        self.assertEqual(response.json()["payer_phone_masked"], "078****456")

        self.client.force_authenticate(learner)
        self.assertTrue(self.client.get("/api/auth/me/").json()["is_premium"])

        self.login(self.admin)
        duplicate = self.client.post("/api/manage/payments/record-manual/", {
            "user": learner.id, "plan": self.plan.id, "amount_rwf": 5000, "reference": "RCPT-001",
        }, format="json")
        self.assertEqual(duplicate.status_code, 400)
        self.assertTrue(AuditLog.objects.filter(action="payment_recorded").exists())

    def test_role_change_is_audited_and_self_demotion_blocked(self):
        learner = make_user()
        response = self.client.patch(f"/api/manage/users/{learner.id}/", {"role": "instructor"}, format="json")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(AuditLog.objects.get().action, "role_change")

        own = self.client.patch(f"/api/manage/users/{self.admin.id}/", {"role": "learner"}, format="json")
        self.assertEqual(own.status_code, 400)

    def test_stats(self):
        response = self.client.get("/api/manage/stats/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["users"]["total"], 1)

    def test_checkout_is_honest_about_missing_provider(self):
        response = self.client.post("/api/payments/checkout/", {"plan": "premium-month"}, format="json")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json()["code"], "payments_unavailable")
