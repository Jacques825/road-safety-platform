"""
All API routes, mounted at /api/. A full endpoint list with examples is
in documentation/05-api-reference.md.
"""

from django.urls import include, path

from assessments import views as assessment_views
from courses import views as course_views
from payments import views as payment_views
from progress import views as progress_views
from subscriptions import views as subscription_views
from traffic_signs import views as sign_views

urlpatterns = [
    path("", include("core.urls")),
    path("auth/", include("accounts.urls")),
    # Learning content
    path("topics/", course_views.TopicListView.as_view(), name="topic-list"),
    path("courses/", course_views.CourseListView.as_view(), name="course-list"),
    path("courses/<slug:slug>/", course_views.CourseDetailView.as_view(), name="course-detail"),
    path("courses/<slug:course_slug>/lessons/<slug:lesson_slug>/", course_views.LessonDetailView.as_view(),
         name="lesson-detail"),
    path("courses/<slug:course_slug>/lessons/<slug:lesson_slug>/progress/",
         course_views.LessonProgressView.as_view(), name="lesson-progress"),
    # Traffic signs
    path("sign-categories/", sign_views.SignCategoryListView.as_view(), name="sign-category-list"),
    path("signs/", sign_views.SignListView.as_view(), name="sign-list"),
    path("signs/<str:code>/", sign_views.SignDetailView.as_view(), name="sign-detail"),
    # Quizzes and exams
    path("assessments/", assessment_views.AssessmentListView.as_view(), name="assessment-list"),
    path("attempts/", assessment_views.AttemptListCreateView.as_view(), name="attempt-list"),
    path("attempts/<int:pk>/", assessment_views.AttemptDetailView.as_view(), name="attempt-detail"),
    path("attempts/<int:pk>/answer/", assessment_views.AttemptAnswerView.as_view(), name="attempt-answer"),
    path("attempts/<int:pk>/flag/", assessment_views.AttemptFlagView.as_view(), name="attempt-flag"),
    path("attempts/<int:pk>/submit/", assessment_views.AttemptSubmitView.as_view(), name="attempt-submit"),
    # Progress
    path("progress/summary/", progress_views.ProgressSummaryView.as_view(), name="progress-summary"),
    # Plans, subscription, payments
    path("plans/", subscription_views.PlanListView.as_view(), name="plan-list"),
    path("subscription/", subscription_views.MySubscriptionView.as_view(), name="my-subscription"),
    path("payments/checkout/", payment_views.CheckoutView.as_view(), name="checkout"),
    # Management (instructors / administrators)
    path("manage/", include("staff.urls")),
]
