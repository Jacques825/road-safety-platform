import {
  BarChart3, BookOpen, ClipboardCheck, CreditCard, Home, LogOut, Settings2, SignpostBig, Timer, User,
} from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import LanguageSwitcher from '../components/LanguageSwitcher'
import Logo from '../components/Logo'
import Badge from '../components/ui/Badge'
import { useAuth } from '../context/AuthContext'
import { useI18n } from '../i18n/I18nProvider'

export default function LearnerLayout() {
  const { t } = useI18n()
  const { user, logout, isInstructor } = useAuth()
  const navigate = useNavigate()

  const main = [
    { to: '/app', end: true, icon: Home, label: t('nav.home') },
    { to: '/app/learn', icon: BookOpen, label: t('nav.learn') },
    { to: '/app/signs', icon: SignpostBig, label: t('nav.signs') },
    { to: '/app/practice', icon: ClipboardCheck, label: t('nav.practice') },
    { to: '/app/exams', icon: Timer, label: t('nav.exams') },
    { to: '/app/progress', icon: BarChart3, label: t('nav.progress') },
  ]
  const account = [
    { to: '/app/subscription', icon: CreditCard, label: t('nav.subscription') },
    { to: '/app/profile', icon: User, label: t('nav.profile') },
    ...(isInstructor ? [{ to: '/manage', icon: Settings2, label: t('nav.manage') }] : []),
  ]
  const mobile = [main[0], main[1], main[2], main[3], { to: '/app/profile', icon: User, label: t('nav.profile') }]

  const sideLink = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive ? 'bg-primary-soft text-green-900' : 'text-ink-muted hover:bg-surface hover:text-ink'}`

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-surface lg:flex">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-3">{t('common.skip_to_content')}</a>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-white px-4 py-5 lg:flex">
        <div className="px-2"><Logo to="/app" /></div>
        <nav className="mt-8 flex flex-col gap-1" aria-label={t('nav.main')}>
          {main.map(({ to, end, icon: Icon, label }) => (
            <NavLink key={to} to={to} end={end} className={sideLink}><Icon className="size-5" aria-hidden="true" />{label}</NavLink>
          ))}
        </nav>
        <nav className="mt-auto flex flex-col gap-1 border-t border-border pt-4" aria-label={t('nav.account')}>
          {account.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} className={sideLink}><Icon className="size-5" aria-hidden="true" />{label}</NavLink>
          ))}
          <button type="button" onClick={handleLogout}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-muted hover:bg-surface hover:text-ink">
            <LogOut className="size-5" aria-hidden="true" />{t('auth.sign_out')}
          </button>
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="lg:hidden"><Logo to="/app" /></div>
          <div className="hidden text-sm text-ink-muted lg:block">
            {t('nav.signed_in_as')} <span className="font-medium text-ink">{user?.first_name || user?.email}</span>
            {user?.is_premium && <Badge tone="amber" className="ml-2">Premium</Badge>}
          </div>
          <LanguageSwitcher compact />
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl px-4 pt-6 pb-28 sm:px-6 lg:pb-12">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
        aria-label={t('nav.main')}>
        {mobile.map(({ to, end, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? 'text-primary' : 'text-ink-muted'}`}>
            <Icon className="size-5" aria-hidden="true" />{label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
