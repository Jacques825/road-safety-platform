import {
  ArrowLeft, BarChart3, BookOpen, ClipboardList, CreditCard, FileClock, FolderTree, Gavel, LayoutDashboard,
  ListChecks, Receipt, SignpostBig, Tags, Users, Wallet,
} from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import LanguageSwitcher from '../components/LanguageSwitcher'
import Logo from '../components/Logo'
import { useAuth } from '../context/AuthContext'
import { useI18n } from '../i18n/I18nProvider'

export default function ManageLayout() {
  const { t } = useI18n()
  const { isAdmin, user } = useAuth()
  const sections = [
    { title: t('manage.nav.content'), items: [
      { to: '/manage', end: true, icon: LayoutDashboard, label: t('manage.nav.overview') },
      { to: '/manage/courses', icon: FolderTree, label: t('manage.nav.courses') },
      { to: '/manage/lessons', icon: BookOpen, label: t('manage.nav.lessons') },
      { to: '/manage/topics', icon: Tags, label: t('manage.nav.topics') },
      { to: '/manage/signs', icon: SignpostBig, label: t('manage.nav.signs') },
      { to: '/manage/questions', icon: ListChecks, label: t('manage.nav.questions') },
      { to: '/manage/assessments', icon: ClipboardList, label: t('manage.nav.assessments') },
      { to: '/manage/legal', icon: Gavel, label: t('manage.nav.legal') },
    ] },
    ...(isAdmin ? [{ title: t('manage.nav.administration'), items: [
      { to: '/manage/reports', icon: BarChart3, label: t('manage.nav.reports') },
      { to: '/manage/users', icon: Users, label: t('manage.nav.users') },
      { to: '/manage/plans', icon: Wallet, label: t('manage.nav.plans') },
      { to: '/manage/subscriptions', icon: CreditCard, label: t('manage.nav.subscriptions') },
      { to: '/manage/payments', icon: Receipt, label: t('manage.nav.payments') },
      { to: '/manage/audit-log', icon: FileClock, label: t('manage.nav.audit') },
    ] }] : []),
  ]
  const linkClass = ({ isActive }) =>
    `flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${
      isActive ? 'bg-ink text-white' : 'text-ink-muted hover:bg-surface hover:text-ink'}`

  return (
    <div className="min-h-screen bg-surface lg:flex">
      <aside className="border-b border-border bg-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between px-4 py-4">
          <Logo to="/manage" />
          <div className="lg:hidden"><LanguageSwitcher compact /></div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:gap-0 lg:pb-6" aria-label={t('manage.nav.label')}>
          {sections.map((section) => (
            <div key={section.title} className="flex gap-1 lg:mb-4 lg:flex-col">
              <p className="hidden px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-400 lg:block">{section.title}</p>
              {section.items.map(({ to, end, icon: Icon, label }) => (
                <NavLink key={to} to={to} end={end} className={linkClass}><Icon className="size-4" aria-hidden="true" />{label}</NavLink>
              ))}
            </div>
          ))}
          <NavLink to="/app" className={linkClass}><ArrowLeft className="size-4" aria-hidden="true" />{t('manage.nav.back')}</NavLink>
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="hidden h-14 items-center justify-between border-b border-border bg-white px-6 lg:flex">
          <p className="text-sm text-ink-muted">{t('manage.signed_in_as', { email: user?.email, role: user?.role })}</p>
          <LanguageSwitcher compact />
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6"><Outlet /></main>
      </div>
    </div>
  )
}
