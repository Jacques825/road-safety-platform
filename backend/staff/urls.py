from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter(trailing_slash=True)
router.include_root_view = False
router.register("topics", views.TopicViewSet, basename="manage-topic")
router.register("courses", views.CourseViewSet, basename="manage-course")
router.register("lessons", views.LessonViewSet, basename="manage-lesson")
router.register("lesson-media", views.LessonMediaViewSet, basename="manage-lesson-media")
router.register("sign-categories", views.SignCategoryViewSet, basename="manage-sign-category")
router.register("signs", views.TrafficSignViewSet, basename="manage-sign")
router.register("questions", views.QuestionViewSet, basename="manage-question")
router.register("assessments", views.AssessmentViewSet, basename="manage-assessment")
router.register("legal-sources", views.LegalSourceViewSet, basename="manage-legal-source")
router.register("legal-references", views.LegalReferenceViewSet, basename="manage-legal-reference")
router.register("users", views.UserViewSet, basename="manage-user")
router.register("plans", views.PlanViewSet, basename="manage-plan")
router.register("subscriptions", views.SubscriptionViewSet, basename="manage-subscription")
router.register("payments", views.PaymentViewSet, basename="manage-payment")
router.register("audit-log", views.AuditLogViewSet, basename="manage-audit-log")

urlpatterns = [
    path("overview/", views.ContentOverviewView.as_view(), name="manage-overview"),
    path("stats/", views.StatsView.as_view(), name="manage-stats"),
    path("user-lookup/", views.UserLookupView.as_view(), name="manage-user-lookup"),
    *router.urls,
]
