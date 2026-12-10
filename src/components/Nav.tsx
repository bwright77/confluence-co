import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { CCBug } from './Logo'
import UtilityBar from './UtilityBar'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { FUNDS } from '../lib/donate'
import { useSite } from '../site/useSite'

interface NavChild {
  label: string
  href: string
}

interface NavItem {
  label: string
  href: string
  children?: NavChild[]
}

const NAV_LINKS: NavItem[] = [
  {
    label: 'About',
    href: '/about',
    children: [
      { label: 'About Us', href: '/about' },
      { label: 'Team & Board', href: '/about/team' },
    ],
  },
  { label: 'Projects', href: '/projects' },
  { label: 'Impact', href: '/impact' },
  { label: 'Get Involved', href: '/get-involved' },
  { label: 'News', href: '/news' },
]

export default function Nav() {
  const site = useSite()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const mobileMenuRef = useRef<HTMLDivElement>(null)
  const location = useLocation()

  // Trap focus in the mobile menu, close on Escape, restore focus on close.
  useFocusTrap(mobileOpen, mobileMenuRef, () => setMobileOpen(false))
  // Routes whose top section has its own dark/full-bleed hero — let the nav
  // sit transparently over it until the user scrolls past.
  const DARK_HERO_PREFIXES = ['/about', '/impact', '/projects', '/program-areas', '/news', '/get-involved']
  // Dark hero on the exact route only (children stay solid-nav): /donate and the
  // per-fund donate pages share a photo hero, but /donate/thank-you is a light page.
  const DARK_HERO_EXACT = ['/donate', ...Object.keys(FUNDS).map((slug) => `/donate/${slug}`)]
  const hasDarkHero =
    location.pathname === '/' ||
    DARK_HERO_EXACT.includes(location.pathname) ||
    DARK_HERO_PREFIXES.some(
      (p) => location.pathname === p || location.pathname.startsWith(p + '/')
    )

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close mobile menu on navigation
  useEffect(() => {
    setMobileOpen(false)
    setOpenMenu(null)
  }, [location.pathname])

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const navBg = scrolled || !hasDarkHero
    ? 'bg-cc-navy shadow-lg'
    : 'bg-transparent'

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50">
        <UtilityBar />
        <div className={`transition-all duration-300 ${navBg}`}>
        <nav
          className="container-site flex items-center justify-between h-20 lg:h-24"
          aria-label="Main navigation"
        >
          {/* Logo — oversized bug mark + bold wordmark in HTML (readable at all sizes) */}
          <Link to="/" className="flex items-center gap-2 shrink-0" aria-label={`${site.name} — home`}>
            <CCBug variant="dark" className="h-12 w-12 md:h-14 md:w-14 shrink-0" />
            <div className="leading-none" translate="no">
              <div className="font-display font-bold uppercase text-white tracking-wide"
                style={{ fontSize: 'clamp(1.1rem, 2vw, 1.45rem)', letterSpacing: '0.06em' }}>
                Confluence
              </div>
              <div className="font-display font-semibold uppercase text-cc-sky tracking-widest"
                style={{ fontSize: 'clamp(0.7rem, 1.3vw, 0.9rem)', letterSpacing: '0.2em' }}>
                {site.lockupWord}
              </div>
            </div>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden lg:flex items-center gap-6 xl:gap-8">
            {NAV_LINKS.map((link) =>
              link.children ? (
                // Disclosure container: hover/focus handlers coordinate the
                // menu's open state; the interactive control is the <button>
                // child (which has click + keyboard support), so the wrapper
                // itself is intentionally not a role-bearing widget.
                // eslint-disable-next-line jsx-a11y/no-static-element-interactions
                <div
                  key={link.label}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(link.label)}
                  onMouseLeave={() => setOpenMenu(null)}
                  onBlur={(e) => {
                    // Close once focus leaves the trigger + submenu entirely.
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      setOpenMenu(null)
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setOpenMenu(null)
                  }}
                >
                  <button
                    onClick={() =>
                      setOpenMenu(openMenu === link.label ? null : link.label)
                    }
                    className="flex items-center gap-1 text-white font-display font-semibold text-sm uppercase tracking-display hover:text-cc-sky-bright transition-colors"
                    aria-expanded={openMenu === link.label}
                    aria-haspopup="true"
                  >
                    {link.label}
                    <svg
                      className={`w-3 h-3 transition-transform duration-200 ${openMenu === link.label ? 'rotate-180' : ''}`}
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>

                  {/* Always rendered (just hidden when closed) so the Google
                      Translate widget translates the submenu labels on its
                      initial pass — conditionally-mounted nodes get missed and
                      show in English while the rest of the page is translated.
                      `hidden` (display:none) also drops them from tab order. */}
                  <div
                    className={`absolute top-full left-0 pt-2 w-56 ${openMenu === link.label ? '' : 'hidden'}`}
                    style={{ marginTop: '-1px' }}
                  >
                    <div className="bg-cc-navy border border-white/10 rounded shadow-2xl overflow-hidden">
                      {link.children.map((child) => (
                        <NavLink
                          key={child.href}
                          to={child.href}
                          className={({ isActive }) =>
                            `block px-4 py-3 font-body text-sm transition-colors border-l-2 ${
                              isActive
                                ? 'text-cc-sky-bright border-cc-sky bg-white/5'
                                : 'text-white/90 border-transparent hover:text-cc-sky-bright hover:border-cc-sky hover:bg-white/5'
                            }`
                          }
                        >
                          {child.label}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <NavLink
                  key={link.label}
                  to={link.href}
                  className={({ isActive }) =>
                    `font-display font-semibold text-sm uppercase tracking-display transition-colors ${
                      isActive ? 'text-cc-sky-bright' : 'text-white hover:text-cc-sky-bright'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              )
            )}

            <Link
              to="/donate"
              className="ml-2 bg-cc-orange text-white font-display font-bold text-sm uppercase tracking-display px-5 py-2.5 rounded transition-all duration-200 hover:bg-white hover:text-cc-orange hover:shadow-lg"
            >
              Donate
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden text-white p-2 -mr-2"
            aria-label="Open navigation menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </nav>
        </div>
      </header>

      {/* Mobile full-screen overlay */}
      <div
        ref={mobileMenuRef}
        className={`lg:hidden fixed inset-0 z-[60] bg-cc-night transition-opacity duration-300 ${
          mobileOpen
            ? 'opacity-100 visible pointer-events-auto'
            : 'opacity-0 invisible pointer-events-none'
        }`}
        aria-modal="true"
        role="dialog"
        aria-label="Navigation menu"
        aria-hidden={!mobileOpen}
      >
        {/* Decorative landscape background */}
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <svg
            viewBox="0 0 375 812"
            preserveAspectRatio="xMidYMax slice"
            className="absolute bottom-0 w-full"
          >
            <path className="fill-cc-navy" opacity="0.6" d="M0,812 V550 Q80,510 160,490 Q240,470 300,510 Q340,540 375,520 V812 Z" />
            <path className="fill-cc-sky" opacity="0.3" d="M0,812 V650 Q100,620 200,630 Q300,640 375,625 V812 Z" />
            <path style={{ fill: 'rgb(var(--dusk-meadow))' }} opacity="0.5" d="M0,812 V705 Q100,692 200,700 Q300,708 375,698 V812 Z" />
          </svg>
        </div>

        {/* Menu header */}
        <div className="relative z-10 flex items-center justify-between p-6">
          <Link to="/" aria-label={`${site.name} — home`}>
            <CCBug variant="dark" className="h-10 w-10" />
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="text-white p-2"
            aria-label="Close navigation menu"
          >
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Menu links */}
        <nav className="relative z-10 flex flex-col items-center justify-center gap-6 pt-8" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.label}
              to={link.href}
              className={({ isActive }) =>
                `font-display font-bold text-3xl uppercase tracking-wide transition-colors ${
                  isActive ? 'text-cc-sky' : 'text-white hover:text-cc-sky'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}

          <Link
            to="/donate"
            className="mt-4 bg-cc-orange text-white font-display font-bold text-xl uppercase tracking-display px-10 py-4 rounded transition-colors hover:bg-white hover:text-cc-orange"
          >
            Donate
          </Link>
        </nav>

        {/* Tagline at bottom */}
        <p className="absolute bottom-10 left-0 right-0 text-center font-body text-white/50 text-sm italic">
          the confluence of people and place
        </p>
      </div>
    </>
  )
}
