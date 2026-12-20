import Link from 'next/link'
import { navLinks, services } from '@/lib/site-data'
import { BookButton } from './book-button'
import { Brand } from './brand'

export function SiteFooter() {
  const coreService = services[0]

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-columns">
          <div className="footer-brand">
            <Brand />
            <p>IV hydration, with time for your questions. Fictional clinic prototype.</p>
          </div>
          <div>
            <span className="footer-label">EXPLORE</span>
            <nav className="footer-nav" aria-label="Footer">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
          <div>
            <span className="footer-label">LOCATION</span>
            <p>Austin, Texas</p>
            <small>
              Design placeholder — verified address, hours, and clinician credentials will be
              published before launch.
            </small>
          </div>
        </div>
        <div className="footer-booking">
          <div>
            <span className="eyebrow">BOOKING PREVIEW</span>
            <h3>
              {coreService.name} <i>·</i> ${coreService.price} <small>per appointment</small>
            </h3>
            <p>
              Sample prototype pricing. Trying the demo does not reserve an appointment or take
              payment.
            </p>
          </div>
          <BookButton serviceSlug={coreService.slug} />
        </div>
        <div className="footer-bottom">
          <span>Fictional business. Frontend demo prototype only.</span>
          <span>
            Sample pricing, service options, provider placeholders, and proposed policies require
            verification before launch.
          </span>
        </div>
      </div>
    </footer>
  )
}
