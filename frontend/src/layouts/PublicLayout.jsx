import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import LanguageSwitcher from '../components/LanguageSwitcher'
import Logo from '../components/Logo'
import Button from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'
import { useI18n } from '../i18n/I18nProvider'

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL

export default function PublicLayout() {
  const { t } = useI18n()
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const links = [
    { to: '/signs', label: t('nav.signs') },
    { to: '/pricing', label: t('nav.pricing') },
    { to: '/about', label: t('nav.about') },
  ]
  const navClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'text-primary' : 'text-ink-muted hover:text-ink'}`

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-3">{t('common.skip_to_content')}</a>
      <header className="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label={t('nav.main')}>
            {links.map((link) => <NavLink key={link.to} to={link.to} className={navClass}>{link.label}</NavLink>)}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <LanguageSwitcher />
            {user ? (
              <Button to="/app" size="sm">{t('nav.my_learning')}</Button>
            ) : (
              <>
                <Button to="/login" size="sm" variant="ghost">{t('auth.sign_in')}</Button>
                <Button to="/register" size="sm">{t('auth.start_free')}</Button>
              </>
            )}
          </div>
          <button type="button" className="rounded-lg p-2 md:hidden" onClick={() => setOpen(!open)}
            aria-expanded={open} aria-label={t('nav.menu')}>
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
        {open && (
          <div className="border-t border-border px-4 pb-4 md:hidden">
            <nav className="flex flex-col py-2" aria-label={t('nav.main')}>
              {links.map((link) => (
                <NavLink key={link.to} to={link.to} className={navClass} onClick={() => setOpen(false)}>{link.label}</NavLink>
              ))}
            </nav>
            <div className="flex flex-col gap-2">
              <LanguageSwitcher className="w-full [&_select]:w-full" />
              {user ? <Button to="/app" onClick={() => setOpen(false)}>{t('nav.my_learning')}</Button> : (
                <>
                  <Button to="/register" onClick={() => setOpen(false)}>{t('auth.start_free')}</Button>
                  <Button to="/login" variant="secondary" onClick={() => setOpen(false)}>{t('auth.sign_in')}</Button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main id="main" className="flex-1"><Outlet /></main>

      <footer className="bg-ink text-slate-300">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo inverted />
            <p className="mt-3 max-w-sm text-sm">{t('footer.tagline')}</p>
            <p className="mt-4 max-w-md text-xs text-slate-400">{t('footer.disclaimer')}</p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">{t('footer.learn')}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/signs" className="hover:text-white">{t('nav.signs')}</Link></li>
              <li><Link to="/register" className="hover:text-white">{t('footer.lessons_practice')}</Link></li>
              <li><Link to="/pricing" className="hover:text-white">{t('nav.pricing')}</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">{t('footer.platform')}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-white">{t('nav.about')}</Link></li>
              <li><Link to="/terms" className="hover:text-white">{t('footer.terms')}</Link></li>
              <li><Link to="/privacy" className="hover:text-white">{t('footer.privacy')}</Link></li>
              {CONTACT_EMAIL && <li><a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-white">{CONTACT_EMAIL}</a></li>}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} · {t('footer.rights')}
        </div>
      </footer>
    </div>
  )
}
