from django.test import override_settings

from core.models import ContentKind, ReviewStatus
from core.testing import APITestCase, make_course, make_lesson, make_question, make_topic, make_user


class CourseVisibilityTests(APITestCase):
    def setUp(self):
        super().setUp()
        self.course = make_course("basics")
        self.lesson = make_lesson(self.course, "seat-belts", position=1)
        self.premium_lesson = make_lesson(self.course, "advanced", is_premium=True, position=2)
        make_lesson(self.course, "unpublished", is_published=False)
        make_lesson(self.course, "unreviewed", needs_review=True)
        make_lesson(self.course, "draft-text", status=ReviewStatus.DRAFT)
        make_course("hidden", is_published=False)

    def test_course_list_shows_only_published_reviewed_content(self):
        courses = self.client.get("/api/courses/").json()
        self.assertEqual([c["slug"] for c in courses], ["basics"])
        self.assertEqual(courses[0]["lesson_count"], 2)

    def test_course_detail_marks_premium_lessons_locked(self):
        lessons = self.client.get("/api/courses/basics/").json()["lessons"]
        self.assertEqual([(l["slug"], l["is_locked"]) for l in lessons], [("seat-belts", False), ("advanced", True)])

    @override_settings(CONTENT_SHOW_UNREVIEWED=True)
    def test_development_mode_shows_drafts_flagged(self):
        lessons = self.client.get("/api/courses/basics/").json()["lessons"]
        draft = next(l for l in lessons if l["slug"] == "draft-text")
        self.assertEqual(draft["review_status"], "draft")

    def test_lesson_requires_login_and_premium_where_marked(self):
        self.assertEqual(self.client.get("/api/courses/basics/lessons/seat-belts/").status_code, 403)
        self.login(make_user())
        self.assertEqual(self.client.get("/api/courses/basics/lessons/seat-belts/").status_code, 200)
        locked = self.client.get("/api/courses/basics/lessons/advanced/")
        self.assertEqual(locked.status_code, 403)
        self.assertEqual(locked.json()["code"], "premium_required")
        self.assertEqual(self.client.get("/api/courses/basics/lessons/unpublished/").status_code, 404)

        self.login(make_user(premium=True))
        self.assertEqual(self.client.get("/api/courses/basics/lessons/advanced/").status_code, 200)

    def test_lesson_detail_navigation_and_progress(self):
        self.login(make_user(premium=True))
        lesson = self.client.get("/api/courses/basics/lessons/seat-belts/").json()
        self.assertEqual((lesson["previous_slug"], lesson["next_slug"]), (None, "advanced"))
        self.assertIsNone(lesson["progress"])

        url = "/api/courses/basics/lessons/seat-belts/progress/"
        self.assertEqual(self.client.post(url, {"action": "view"}, format="json").json()["status"], "in_progress")
        self.assertEqual(self.client.post(url, {"action": "complete"}, format="json").json()["status"], "completed")
        course = self.client.get("/api/courses/basics/").json()
        self.assertEqual(course["completed_count"], 1)

    def test_language_fallback_is_reported(self):
        lesson = self.client.get("/api/courses/basics/?lang=fr").json()["lessons"][0]
        self.assertEqual(lesson["language"], "en")
        self.assertTrue(lesson["is_fallback_language"])


class ProgressSummaryTests(APITestCase):
    def test_weak_topic_drives_recommendations(self):
        user = self.login(make_user())
        weak = make_topic("overtaking")
        course = make_course("rules")
        make_lesson(course, "intro", position=1)
        target = make_lesson(course, "overtaking-safely", topic=weak, position=2)
        for _ in range(3):
            make_question(topic=weak)

        attempt = self.client.post("/api/attempts/", {"topic": "overtaking"}, format="json").json()
        for item in attempt["items"]:
            wrong = item["options"][1]["id"]  # make_question puts the correct answer first
            self.client.post(f"/api/attempts/{attempt['id']}/answer/", {"position": item["position"],
                                                                        "option": wrong}, format="json")
        self.client.post(f"/api/attempts/{attempt['id']}/submit/")

        summary = self.client.get("/api/progress/summary/").json()
        self.assertEqual(summary["weak_topics"][0]["slug"], "overtaking")
        self.assertEqual(summary["recommended_lessons"][0]["slug"], target.slug)
        self.assertEqual(summary["lessons"]["total"], 2)
        self.assertTrue(summary["analytics_locked"])
        self.assertIsNone(summary["topic_breakdown"])
        self.assertEqual(summary["continue_lesson"]["slug"], "intro")
        self.assertEqual(user.attempts.count(), 1)


class LegalPublishingRuleTests(APITestCase):
    def test_legal_requirement_cannot_be_published_without_verified_reference(self):
        from datetime import date

        from legal.models import LegalReference, LegalSource

        self.login(make_user(role="instructor"))
        course = make_course()
        payload = {"course": course.id, "slug": "speed", "content_kind": ContentKind.LEGAL_REQUIREMENT,
                   "is_published": True,
                   "translations": [{"language": "en", "title": "Speed", "body": "...", "review_status": "draft"}]}
        refused = self.client.post("/api/manage/lessons/", payload, format="json")
        self.assertEqual(refused.status_code, 400)
        self.assertIn("is_published", refused.json())

        source = LegalSource.objects.create(title="Test law", status=LegalSource.Status.UNVERIFIED)
        reference = LegalReference.objects.create(source=source, provision="Art. 1", verified_on=date.today())
        payload["legal_references"] = [reference.id]
        self.assertEqual(self.client.post("/api/manage/lessons/", payload, format="json").status_code, 400)

        source.status = LegalSource.Status.IN_FORCE
        source.save()
        accepted = self.client.post("/api/manage/lessons/", payload, format="json")
        self.assertEqual(accepted.status_code, 201, accepted.content)
