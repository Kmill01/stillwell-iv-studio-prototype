import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { services } from '@/lib/site-data'
import { BookButton } from '@/components/site/book-button'
import { PageHero, SectionIntro } from '@/components/site/section-intro'

export const metadata: Metadata = {
  title: 'Services | Stillwell IV Studio',
  description:
    'Explore sample appointment options at Stillwell IV Studio. Every treatment is subject to clinical assessment.',
}

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="SERVICES"
        title="Appointments, clearly explained."
        copy="Every option starts with a conversation and clinical assessment. Prices shown are sample prototype pricing."
      />
      <section className="section container">
        <div className="service-grid">
          {services.map((service) => (
            <Link href={`/services/${service.slug}`} className="service-card" key={service.slug}>
              <div className="service-card-image">
                <img src={service.image} alt={service.imageAlt} />
              </div>
              <div className="service-card-body">
                <div className="service-card-head">
                  <h2>{service.name}</h2>
                  <span>${service.price}</span>
                </div>
                <p>{service.summary}</p>
                <span className="text-link">
                  View details <ArrowRight size={14} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section expect-section">
        <div className="container cta-band">
          <SectionIntro
            eyebrow="BOOKING PREVIEW"
            title="Walk through the demo flow."
            copy="Explore sample availability in America/Chicago. Nothing is reserved, charged, or sent."
          />
          <div className="cta-actions">
            <BookButton serviceSlug={services[0].slug} />
          </div>
        </div>
      </section>
    </>
  )
}
