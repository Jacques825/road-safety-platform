import { lazy, Suspense } from 'react'
import { createBrowserRouter } from 'react-router'
import { CardSkeletons } from '../components/ui/Feedback'
import PublicLayout from '../layouts/PublicLayout'
import { ForgotPassword, Login, Register, ResetPassword, VerifyEmail } from '../pages/public/Auth'
import { About, NotFound, Pricing, Privacy, Terms } from '../pages/public/InfoPages'
import Landing from '../pages/public/Landing'
import { GuestOnly, RequireAdmin, RequireAuth, RequireInstructor } from './guards'

/*
 * Code splitting: a visitor opening the landing page downloads only the
 * public pages. The learner app, the exam screen and the staff area are
 * separate files fetched when first opened, which matters on mobile data.
 */
const loaders = {
  learnerLayout: () => import('../layouts/LearnerLayout'),
  examLayout: () => import('../layouts/ExamLayout'),
  manageLayout: () => import('../layouts/ManageLayout'),
  dashboard: () => import('../pages/learner/Dashboard'),
  learn: () => import('../pages/learner/Learn'),
  lesson: () => import('../pages/learner/Lesson'),
  signs: () => import('../pages/learner/Signs'),
  practice: () => import('../pages/learner/Practice'),
  runner: () => import('../pages/learner/AttemptRunner'),
  result: () => import('../pages/learner/Result'),
  account: () => import('../pages/learner/Account'),
  content: () => import('../pages/manage/ContentPages'),
  admin: () => import('../pages/manage/AdminPages'),
}
const cache = new Map()
function lazyExport(loader, name) {
  const key = `${loader}:${name}`
  if (!cache.has(key)) cache.set(key, lazy(() => loader().then((m) => ({ default: m[name] }))))
  return cache.get(key)
}
const page = (loader, name = 'default', props = {}) => {
  const Component = lazyExport(loader, name)
  return <Suspense fallback={<CardSkeletons />}><Component {...props} /></Suspense>
}
const L = loaders

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <Landing /> },
      { path: 'pricing', element: <Pricing /> },
      { path: 'about', element: <About /> },
      { path: 'terms', element: <Terms /> },
      { path: 'privacy', element: <Privacy /> },
      { path: 'signs', element: page(L.signs, 'SignLibrary', { basePath: '/signs', publicView: true }) },
      { path: 'signs/:code', element: page(L.signs, 'SignDetail', { basePath: '/signs', publicView: true }) },
      { path: 'verify-email/:uid/:token', element: <VerifyEmail /> },
      { path: 'reset-password/:uid/:token', element: <ResetPassword /> },
      {
        element: <GuestOnly />,
        children: [
          { path: 'login', element: <Login /> },
          { path: 'register', element: <Register /> },
          { path: 'forgot-password', element: <ForgotPassword /> },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    path: 'app',
    element: <RequireAuth />,
    children: [
      {
        element: page(L.learnerLayout),
        children: [
          { index: true, element: page(L.dashboard) },
          { path: 'learn', element: page(L.learn, 'Courses') },
          { path: 'learn/:courseSlug', element: page(L.learn, 'CourseDetail') },
          { path: 'learn/:courseSlug/:lessonSlug', element: page(L.lesson) },
          { path: 'signs', element: page(L.signs, 'SignLibrary') },
          { path: 'signs/:code', element: page(L.signs, 'SignDetail') },
          { path: 'practice', element: page(L.practice, 'Practice') },
          { path: 'practice/:attemptId', element: page(L.runner) },
          { path: 'exams', element: page(L.practice, 'Exams') },
          { path: 'exams/:slug', element: page(L.practice, 'ExamStart') },
          { path: 'attempts/:attemptId/result', element: page(L.result) },
          { path: 'progress', element: page(L.account, 'Progress') },
          { path: 'subscription', element: page(L.account, 'Subscription') },
          { path: 'profile', element: page(L.account, 'Profile') },
          { path: '*', element: <NotFound /> },
        ],
      },
      {
        // A mock exam runs in a distraction-free layout with no navigation.
        element: page(L.examLayout),
        children: [{ path: 'exam/:attemptId', element: page(L.runner) }],
      },
    ],
  },
  {
    path: 'manage',
    element: <RequireInstructor />,
    children: [
      {
        element: page(L.manageLayout),
        children: [
          { index: true, element: page(L.admin, 'Overview') },
          { path: 'courses', element: page(L.content, 'CoursesPage') },
          { path: 'lessons', element: page(L.content, 'LessonsPage') },
          { path: 'topics', element: page(L.content, 'TopicsPage') },
          { path: 'signs', element: page(L.content, 'SignsPage') },
          { path: 'questions', element: page(L.content, 'QuestionsPage') },
          { path: 'assessments', element: page(L.content, 'AssessmentsPage') },
          { path: 'legal', element: page(L.content, 'LegalPage') },
          {
            element: <RequireAdmin />,
            children: [
              { path: 'reports', element: page(L.admin, 'Reports') },
              { path: 'users', element: page(L.admin, 'UsersPage') },
              { path: 'plans', element: page(L.content, 'PlansPage') },
              { path: 'subscriptions', element: page(L.admin, 'SubscriptionsPage') },
              { path: 'payments', element: page(L.admin, 'PaymentsPage') },
              { path: 'audit-log', element: page(L.admin, 'AuditLogPage') },
            ],
          },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
])
