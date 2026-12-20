import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Check, Info } from 'lucide-react'
import { getService, services } from '@/lib/site-data'
import { BookButton } from '@/components/site/book-button'
import { MobileBookingBar } from '@/components/site/mobile-booking-bar'

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const service = getService(slug)
  if (!service) return { title: 'Service not found | Stillwell IV Studio' }
  return { title: `${service.name} | Stillwell IV Studio`, description: service.summary }
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const service = getService(slug)
  if (!service) notFound()

  const others = services.filter((s) => s.slug !== service.slug)

  return (
    <>
      <section className="hero container service-hero">
        <div className="hero-copy">
          <Link href="/services" className="back-link">
            <ArrowLeft size={14} aria-hidden="true" /> All services
          </Link>
          <span className="eyebrow">SERVICE · SAMPLE OPTION</span>
          <h1>{service.name}</h1>
          <p>{service.description}</p>

          <div className="hero-offer">
            <div className="hero-offer-primary">
              <strong>{service.name}</strong>
              <span className="hero-price">${service.price}</span>
              <span className="hero-price-unit">per appointment</span>
            </div>
            <span className="hero-offer-note">
              Sample prototype pricing · subject to clinical assessment
            </span>
          </div>

          <div id="service-hero-cta" className="hero-actions">
            <BookButton serviceSlug={service.slug} />
            <Link href="/services" className="text-link">
              Compare services
            </Link>
          </div>

          <div className="demo-reassurance" role="note">
            <Info size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>
              Opens the demo with <strong>{service.name}</strong> preselected. No appointment or
              charge is created.
            </span>
          </div>
        </div>

        <div className="hero-media">
          <div className="hero-arch-frame">
            <img src={service.image} alt={service.imageAlt} />
          </div>
        </div>
      </section>

      <section className="section expect-section">
        <div className="container detail-grid">
          <div>
            <span className="eyebrow">WHAT&apos;S INCLUDED</span>
            <ul className="check-list">
              {service.includes.map((item) => (
                <li key={item}>
                  <Check size={16} aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className="eyebrow">OTHER SAMPLE OPTIONS</span>
            <ul className="other-services">
              {others.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`}>
                    <span>{s.name}</span>
                    <span>${s.price}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <MobileBookingBar
        watchId="service-hero-cta"
        serviceSlug={service.slug}
        serviceName={service.name}
        price={service.price}
      />
    </>
  )
}
