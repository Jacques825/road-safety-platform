from datetime import timedelta

from django.test import override_settings
from django.utils import timezone

from core.testing import APITestCase, make_assessment, make_question, make_topic, make_user

from .models import Attempt

LEAK_KEYS = {"is_correct", "correct_option", "explanation"}


class MockExamTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.user = self.login(make_user())
        self.questions = [make_question(correct=0) for _ in range(3)]
        self.exam = make_assessment(question_count=3, pass_mark=60)

    def _start(self):
        response = self.client.post("/api/attempts/", {"assessment": self.exam.slug}, format="json")
        self.assertEqual(response.status_code, 201, response.content)
        return response.json()

    def _correct_option(self, item):
        question = next(q for q in self.questions if q.translations.first().prompt == item["prompt"]
                        and {o.id for o in q.options.all()} == {o["id"] for o in item["options"]})
        return question.options.get(is_correct=True).id

    def test_no_answers_are_revealed_before_submission(self):
        attempt = self._start()
        for item in attempt["items"]:
            self.assertFalse(LEAK_KEYS & item.keys(), item)
            # Option payload is only id and text: no correctness flag.
            self.assertEqual(set(item["options"][0].keys()), {"id", "text"})

        item = attempt["items"][0]
        answered = self.client.post(f"/api/attempts/{attempt['id']}/answer/",
                                    {"position": 1, "option": item["options"][1]["id"]}, format="json").json()
        self.assertFalse(LEAK_KEYS & answered.keys())
        self.assertNotIn("score", self.client.get(f"/api/attempts/{attempt['id']}/").json())

    def test_marking_and_review(self):
        attempt = self._start()
        for item in attempt["items"][:2]:
            self.client.post(f"/api/attempts/{attempt['id']}/answer/",
                             {"position": item["position"], "option": self._correct_option(item)}, format="json")
        result = self.client.post(f"/api/attempts/{attempt['id']}/submit/").json()

        self.assertEqual(result["status"], "submitted")
        self.assertEqual((result["score"], result["max_score"], result["percent"]), (2, 3, 67))
        self.assertTrue(result["passed"])  # 67% >= 60% practice criterion
        unanswered = result["items"][2]
        self.assertFalse(unanswered["is_correct"])
        self.assertIsNotNone(unanswered["correct_option"])
        self.assertEqual(unanswered["explanation"], "Because.")

    def test_answers_can_be_changed_until_submission_but_not_after(self):
        attempt = self._start()
        item = attempt["items"][0]
        url = f"/api/attempts/{attempt['id']}/answer/"
        self.assertEqual(self.client.post(url, {"position": 1, "option": item["options"][1]["id"]},
                                          format="json").status_code, 200)
        self.assertEqual(self.client.post(url, {"position": 1, "option": item["options"][0]["id"]},
                                          format="json").status_code, 200)
        self.client.post(f"/api/attempts/{attempt['id']}/submit/")
        late = self.client.post(url, {"position": 1, "option": item["options"][2]["id"]}, format="json")
        self.assertEqual(late.status_code, 409)

    def test_option_from_another_question_is_rejected(self):
        attempt = self._start()
        other_option = attempt["items"][1]["options"][0]["id"]
        response = self.client.post(f"/api/attempts/{attempt['id']}/answer/",
                                    {"position": 1, "option": other_option}, format="json")
        self.assertEqual(response.status_code, 400)

    def test_server_deadline_is_enforced(self):
        attempt = self._start()
        Attempt.objects.filter(pk=attempt["id"]).update(
            expires_at=timezone.now() - timedelta(seconds=5)
        )
        item = attempt["items"][0]
        response = self.client.post(f"/api/attempts/{attempt['id']}/answer/",
                                    {"position": 1, "option": item["options"][0]["id"]}, format="json")
        self.assertEqual(response.status_code, 409)

        # After the grace period, simply reading the attempt marks it as expired.
        Attempt.objects.filter(pk=attempt["id"]).update(expires_at=timezone.now() - timedelta(minutes=5))
        state = self.client.get(f"/api/attempts/{attempt['id']}/").json()
        self.assertEqual(state["status"], "expired")
        self.assertEqual(state["score"], 0)

    def test_other_users_cannot_see_an_attempt(self):
        attempt = self._start()
        self.login(make_user())
        self.assertEqual(self.client.get(f"/api/attempts/{attempt['id']}/").status_code, 404)

    def test_mock_exam_needs_the_full_question_set(self):
        exam = make_assessment(question_count=10)
        response = self.client.post("/api/attempts/", {"assessment": exam.slug}, format="json")
        self.assertEqual(response.status_code, 409)
        self.assertEqual(response.json()["code"], "not_enough_questions")


class PracticeTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.topic = make_topic("right-of-way")
        for _ in range(4):
            make_question(topic=self.topic)
        make_question(topic=self.topic, is_premium=True)
        make_question(topic=self.topic, is_active=False)
        make_question(topic=self.topic, needs_review=True)

    def test_immediate_feedback_only_after_answering(self):
        self.login(make_user())
        attempt = self.client.post("/api/attempts/", {"topic": "right-of-way", "question_count": 10},
                                   format="json").json()
        self.assertEqual(attempt["feedback_timing"], "immediate")
        self.assertEqual(attempt["question_count"], 4)  # premium, inactive and unreviewed are excluded
        self.assertFalse(LEAK_KEYS & attempt["items"][0].keys())

        option = attempt["items"][0]["options"][0]["id"]
        feedback = self.client.post(f"/api/attempts/{attempt['id']}/answer/", {"position": 1, "option": option},
                                    format="json").json()
        self.assertTrue(feedback["is_correct"])
        self.assertEqual(feedback["explanation"], "Because.")
        self.assertFalse(LEAK_KEYS & self.client.get(f"/api/attempts/{attempt['id']}/").json()["items"][1].keys())

        again = self.client.post(f"/api/attempts/{attempt['id']}/answer/", {"position": 1, "option": option},
                                 format="json")
        self.assertEqual(again.status_code, 400)  # no changing an answer after seeing feedback

    def test_premium_users_get_premium_questions(self):
        self.login(make_user(premium=True))
        attempt = self.client.post("/api/attempts/", {"topic": "right-of-way"}, format="json").json()
        self.assertEqual(attempt["question_count"], 5)

    @override_settings(FREE_ATTEMPTS_PER_DAY=2)
    def test_free_daily_limit(self):
        self.login(make_user())
        codes = [self.client.post("/api/attempts/", {"topic": "right-of-way"}, format="json").status_code
                 for _ in range(3)]
        self.assertEqual(codes, [201, 201, 403])

    def test_premium_exam_is_locked_for_free_users(self):
        exam = make_assessment(is_premium=True, question_count=2)
        self.login(make_user())
        response = self.client.post("/api/attempts/", {"assessment": exam.slug}, format="json")
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["code"], "premium_required")
        listed = next(a for a in self.client.get("/api/assessments/").json() if a["slug"] == exam.slug)
        self.assertTrue(listed["is_locked"])

    def test_requires_login(self):
        self.assertEqual(self.client.get("/api/assessments/").status_code, 403)
