'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { navLinks, services } from '@/lib/site-data'
import { BookButton } from './book-button'
import { useBooking } from './booking-provider'
import { Brand } from './brand'

export function SiteHeader() {
  const pathname = usePathname()
  const { mobileMenuOpen, setMobileMenuOpen } = useBooking()
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname, setMobileMenuOpen])

  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileMenuOpen, setMobileMenuOpen])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <header className="site-header">
      <Link href="/" aria-label="Stillwell IV Studio home">
        <Brand />
      </Link>
      <nav className="main-nav" aria-label="Main">
        {navLinks.map((link) => {
          const active = isActive(link.href)
          return (
            <Link
              key={link.href}
              href={link.href}
              className={active ? 'active' : undefined}
              aria-current={active ? 'page' : undefined}
            >
              {link.label}
            </Link>
          )
        })}
      </nav>
      <BookButton className="header-cta" serviceSlug={services[0].slug} />
      <button
        ref={toggleRef}
        type="button"
        data-mobile-menu-toggle="true"
        className="menu-toggle icon-button"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-expanded={mobileMenuOpen}
        aria-controls="mobile-menu"
        aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
      >
        {mobileMenuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
      </button>
      {mobileMenuOpen && (
        <nav id="mobile-menu" className="mobile-menu" aria-label="Mobile">
          {navLinks.map((link) => {
            const active = isActive(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={active ? 'active' : undefined}
                aria-current={active ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            )
          })}
          <BookButton
            serviceSlug={services[0].slug}
            onClick={() => setMobileMenuOpen(false)}
          />
        </nav>
      )}
    </header>
  )
}
