import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { site } from '../site.config'

type NavItem = { to: string; label: string }
const primary: NavItem[] = [
  { to: '/', label: 'Home' },
  { to: '/work', label: 'Work' },
  { to: '/films', label: 'Short Films' },
  { to: '/dump', label: 'Dump' },
]
const secondary: NavItem[] = [
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

const linkClass = (isActive: boolean) =>
  `relative inline-flex h-8 items-center transition-colors duration-150 ${
    isActive ? 'text-paper after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:bg-accent' : 'text-mute hover:text-paper'
  }`

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)
  const { pathname, query } = useRouter()
  const active = (item: NavItem) => pathname === item.to || pathname.startsWith(`${item.to}/`)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenu(false)
  }, [pathname, query.slug])

  useEffect(() => {
    if (!menu) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [menu])

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 h-[var(--header-h)] border-b transition-colors duration-200 ${
        scrolled || menu ? 'border-line bg-ink/90 backdrop-blur-md' : 'border-transparent bg-transparent'
      }`}
    >
      <div className="gutter grid h-full grid-cols-[1fr_auto] items-center md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="text-[15px] font-medium tracking-tight" aria-label="anzhu.mov, home">
          anzhu<span className="text-accent">.mov</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 text-[13px] md:flex">
          {primary.map((l) => (
            <Link key={l.to} href={l.to} aria-current={active(l) ? 'page' : undefined} className={linkClass(active(l))}>
              {l.label}
            </Link>
          ))}
        </nav>

        <nav aria-label="Secondary" className="hidden items-center justify-end gap-6 text-[13px] md:flex">
          {secondary.map((l) => (
            <Link key={l.to} href={l.to} aria-current={active(l) ? 'page' : undefined} className={linkClass(active(l))}>
              {l.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          className="mono -mr-2 flex h-11 items-center px-2 text-paper md:hidden"
          aria-expanded={menu}
          aria-controls="mobile-menu"
          onClick={() => setMenu((v) => !v)}
        >
          {menu ? 'Close' : 'Menu'}
        </button>
      </div>
    </header>

      {menu && (
        <div id="mobile-menu" className="fade-in fixed inset-x-0 top-[var(--header-h)] bottom-0 z-[45] overflow-y-auto bg-ink md:hidden">
          <nav aria-label="Mobile" className="gutter flex min-h-full flex-col justify-between pb-10 pt-8">
            <ul className="space-y-1">
              {[...primary, ...secondary].map((l, i) => (
                <li key={l.to}>
                  <Link
                    href={l.to}
                    aria-current={active(l) ? 'page' : undefined}
                    onClick={() => setMenu(false)}
                    className={
                      `flex items-baseline gap-4 py-2 font-serif text-5xl leading-none ${active(l) ? 'text-paper' : 'text-paper/60'}`
                    }
                  >
                    <span aria-hidden="true" className="mono text-[10px] text-accent">{String(i + 1).padStart(2, '0')}</span>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mono mt-12 flex gap-6 text-mute">
              <a href={site.instagram} target="_blank" rel="noreferrer">Instagram</a>
              <a href={`mailto:${site.email}`}>Email</a>
            </div>
          </nav>
        </div>
      )}
    </>
  )
}
