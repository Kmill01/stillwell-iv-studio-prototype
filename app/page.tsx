import Link from 'next/link'
import { Check, Info, ShieldCheck } from 'lucide-react'
import { services, whatToExpectSteps } from '@/lib/site-data'
import { BookButton } from '@/components/site/book-button'
import { FaqList } from '@/components/site/faq-list'
import { MobileBookingBar } from '@/components/site/mobile-booking-bar'
import { PrimaryLink } from '@/components/site/primary-button'
import { SectionIntro } from '@/components/site/section-intro'

export default function HomePage() {
  const coreService = services[0]

  return (
    <>
      <section className="hero container">
        <div className="hero-copy">
          <span className="eyebrow">
            IV HYDRATION <i>•</i> AUSTIN, TEXAS <i>•</i> PROTOTYPE
          </span>
          <h1>IV hydration, with time for your questions.</h1>
          <p>
            Review what a visit includes, check sample pricing, and walk through our booking
            preview for Stillwell IV Studio.
          </p>

          <div className="hero-offer">
            <div className="hero-offer-primary">
              <strong>{coreService.name}</strong>
              <span className="hero-price">${coreService.price}</span>
              <span className="hero-price-unit">per appointment</span>
            </div>
            <span className="hero-offer-note">Sample prototype pricing · subject to clinical assessment</span>
          </div>

          <div id="hero-cta" className="hero-actions">
            <BookButton serviceSlug={coreService.slug} />
            <Link href="/services" className="text-link">
              Explore services
            </Link>
          </div>

          <div className="demo-reassurance" role="note">
            <Info size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>
              <strong>Fictional clinic prototype:</strong> trying the demo does not reserve an
              appointment, collect payment, or send your details.
            </span>
          </div>
        </div>

        <div className="hero-media">
          <div className="hero-arch-frame">
            <img src={coreService.image} alt={coreService.imageAlt} />
          </div>
        </div>
      </section>

      <section className="section expect-section">
        <div className="container">
          <SectionIntro
            eyebrow="WHAT TO EXPECT"
            title="One clear process, from arrival to aftercare."
            copy="Every visit follows three calm steps so you know what to expect before deciding whether to proceed."
          />

          <ol className="process-grid">
            {whatToExpectSteps.map((step) => (
              <li className="process-step" key={step.number}>
                <span className="process-step-num" aria-hidden="true">
                  {step.number}
                </span>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </li>
            ))}
          </ol>

          <div className="care-placeholder-band" role="note">
            <ShieldCheck size={18} strokeWidth={1.6} aria-hidden="true" />
            <div>
              <span className="placeholder-kicker">WHO PROVIDES CARE · DESIGN PLACEHOLDER</span>
              <p>
                Verified clinician names, qualifications, and clinical oversight details will be
                published before launch. No credentials, reviews, or treatment outcomes are
                invented in this prototype.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section pricing-section">
        <div className="container">
          <SectionIntro
            eyebrow="SAMPLE PRICING"
            title="Clear sample pricing for your visit."
            copy="Single appointments with no membership or recurring commitment."
          />

          <div className="pricing-card">
            <div className="pricing-main">
              <span className="eyebrow">THE IV HYDRATION VISIT</span>
              <div className="big-price">
                ${coreService.price} <small>per appointment</small>
              </div>
              <p className="pricing-note">Sample prototype pricing · requires confirmation before launch</p>

              <div className="included">
                <strong>Included in this sample visit</strong>
                {coreService.includes.map((item) => (
                  <span key={item}>
                    <Check size={16} aria-hidden="true" /> {item}
                  </span>
                ))}
              </div>

              <div className="pricing-actions">
                <BookButton serviceSlug={coreService.slug} />
                <span className="pricing-guarantee-micro">
                  Demo only — no reservation, charge, or personal details are sent.
                </span>
              </div>
            </div>

            <div className="pricing-policy">
              <span className="policy-label">PROPOSED POLICY · REQUIRES BUSINESS APPROVAL</span>
              <div className="policy-content">
                <h3>Assessment-first pricing</h3>
                <p>
                  Under this proposed policy, the ${coreService.price} appointment fee applies only
                  if treatment proceeds. If a clinician determines treatment is unsuitable, no
                  appointment fee would be charged.
                </p>
              </div>
              <div className="policy-footer">
                <small>
                  Prototype terms for review. Treatment is subject to clinical assessment.
                </small>
              </div>
            </div>
          </div>

          <div className="guarantee">
            <Check size={18} aria-hidden="true" />
            <div>
              <span>PROPOSED SERVICE GUARANTEE</span>
              <h3>Know the price before you proceed.</h3>
              <p>
                We explain the appointment price and any applicable charges before you agree to
                treatment. No additional charge is made without your approval.
              </p>
              <small>
                Prototype policy for review. Clinical suitability and individual experiences vary;
                no treatment outcomes are promised or guaranteed.
              </small>
            </div>
          </div>
        </div>
      </section>

      <section className="section faq-section container">
        <div className="faq-intro">
          <SectionIntro
            eyebrow="FAQ"
            title="Questions before you try the demo?"
            copy="Plain answers on assessment, sample pricing, and what this prototype does."
          />
        </div>
        <div className="faq-list">
          <FaqList />
          <div className="faq-footer-cta">
            <PrimaryLink href="/contact" className="secondary">
              Ask a demo question
            </PrimaryLink>
            <small>No-send demo. Treatment is subject to clinical assessment.</small>
          </div>
        </div>
      </section>

      <MobileBookingBar
        watchId="hero-cta"
        serviceSlug={coreService.slug}
        serviceName={coreService.name}
        price={coreService.price}
      />
    </>
  )
}
