import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { LICENSING_ENABLED } from '../lib/config'
import { SOCIAL } from '../lib/social'

export function Layout() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-rule/70 bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-baseline justify-between gap-4 px-4 py-4 sm:px-8">
          <Link to="/" className="font-serif text-2xl leading-none tracking-tight sm:text-[28px]">
            Zach Allia
          </Link>
          <nav className="flex gap-5 text-[13px] text-muted sm:gap-7">
            <NavLink to="/#work" className="hover:text-ink">Work</NavLink>
            <NavLink to="/#about" className="hover:text-ink">About</NavLink>
            <a href={SOCIAL[0].href} target="_blank" rel="noreferrer" className="hidden hover:text-ink sm:inline">
              Instagram
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-4 py-8 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© Zach Allia. All photographs are mine; please ask before using them.</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {LICENSING_ENABLED && (
              <li>
                <Link to="/license" className="hover:text-ink">Licensing</Link>
              </li>
            )}
            {SOCIAL.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noreferrer" className="hover:text-ink">{s.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </footer>
    </div>
  )
}
