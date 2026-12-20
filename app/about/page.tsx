import type { Metadata } from 'next'
import { ShieldCheck } from 'lucide-react'
import { services, values } from '@/lib/site-data'
import { BookButton } from '@/components/site/book-button'
import { PrimaryLink } from '@/components/site/primary-button'
import { PageHero, SectionIntro } from '@/components/site/section-intro'

export const metadata: Metadata = {
  title: 'About | Stillwell IV Studio',
  description:
    'Learn about the Stillwell IV Studio prototype, built around calm, transparent, assessment-first care.',
}

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="ABOUT STILLWELL"
        title="A quieter approach to IV hydration."
        copy="Stillwell IV Studio is a fictional clinic prototype built around one clear idea: you should understand the process, pricing, and policies before you decide whether to proceed."
      />

      <section className="section care-section container">
        <div className="care-image">
          <img
            src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=85"
            alt="Illustrative clinical care environment (placeholder photography)"
          />
        </div>
        <div className="care-copy">
          <span className="eyebrow">OUR APPROACH</span>
          <h2>Care begins with time for your questions.</h2>
          <p>
            Every visit in this prototype starts with a pre-treatment clinical assessment to review
            suitability before any treatment begins. Pricing and policies are presented upfront so
            there are no surprises.
          </p>
          <div className="placeholder" role="note">
            <ShieldCheck size={20} aria-hidden="true" />
            <span>
              <strong>Who provides care (design placeholder):</strong> Verified clinician names,
              qualifications, and clinical oversight details will be published before launch.
            </span>
          </div>
        </div>
      </section>

      <section className="section expect-section">
        <div className="container">
          <SectionIntro eyebrow="WHAT GUIDES US" title="Principles behind every visit." />
          <div className="feature-grid">
            {values.map((value, i) => (
              <article className="feature-card" key={value.title}>
                <span className="value-number">0{i + 1}</span>
                <h3>{value.title}</h3>
                <p>{value.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section container cta-band">
        <SectionIntro
          title="Have a question or want to test the flow?"
          copy="Try the interactive booking preview or view the no-send demo contact page."
        />
        <div className="cta-actions">
          <BookButton serviceSlug={services[0].slug} />
          <PrimaryLink href="/contact" className="secondary">
            Contact demo
          </PrimaryLink>
        </div>
      </section>
    </>
  )
}
