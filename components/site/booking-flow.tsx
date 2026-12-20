'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Edit2, X } from 'lucide-react'
import {
  BOOKING_TIMEZONE,
  findAvailableSlot,
  getSampleGridForService,
  SAMPLE_CONTACT,
  type SampleDay,
} from '@/lib/booking-slots'
import { getService, services } from '@/lib/site-data'
import { PrimaryButton } from './primary-button'

const stepLabels = ['Appointment', 'Sample details', 'Review'] as const
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type ContactField = 'first' | 'last' | 'email'
type ContactErrors = Partial<Record<ContactField, string>>

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function BookingFlow({
  initialServiceSlug,
  sampleDays,
  close,
}: {
  initialServiceSlug: string
  sampleDays: SampleDay[]
  close: () => void
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [serviceSlug, setServiceSlug] = useState(initialServiceSlug)
  const [selectedSlotId, setSelectedSlotId] = useState('')
  const [slotNotice, setSlotNotice] = useState('')
  const [done, setDone] = useState(false)
  const [form, setForm] = useState({ first: '', last: '', email: '' })
  const [errors, setErrors] = useState<ContactErrors>({})
  const [liveAnnouncement, setLiveAnnouncement] = useState('')

  const dialogRef = useRef<HTMLDivElement>(null)
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)
  const firstInputRef = useRef<HTMLInputElement>(null)
  const lastInputRef = useRef<HTMLInputElement>(null)
  const emailInputRef = useRef<HTMLInputElement>(null)

  const service = getService(serviceSlug) ?? services[0]
  const dayGrid = useMemo(
    () => getSampleGridForService(sampleDays, service.slug),
    [sampleDays, service.slug],
  )
  const selectedSlot = useMemo(
    () => findAvailableSlot(sampleDays, service.slug, selectedSlotId),
    [sampleDays, service.slug, selectedSlotId],
  )

  // Move focus to step heading and announce step transitions
  useEffect(() => {
    const heading = stepHeadingRef.current
    if (heading) {
      heading.focus()
    }
    if (done) {
      setLiveAnnouncement('Demo walkthrough complete. No appointment was reserved and no payment was taken.')
    } else if (step === 1) {
      setLiveAnnouncement(`Step 1 of 3: Choose a sample day and time for ${service.name}.`)
    } else if (step === 2) {
      setLiveAnnouncement('Step 2 of 3: Enter sample contact details or use one-click sample details.')
    } else if (step === 3) {
      setLiveAnnouncement('Step 3 of 3: Review your demo summary.')
    }
  }, [step, done, service.name])

  // Lock background scroll, trap Tab/Shift+Tab, and close on Escape
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
        return
      }

      if (e.key !== 'Tab') return
      const dialog = dialogRef.current
      if (!dialog) return

      const focusables = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetParent !== null,
      )
      if (focusables.length === 0) return

      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement as HTMLElement | null

      if (!active || !dialog.contains(active)) {
        e.preventDefault()
        first.focus()
        return
      }

      if (e.shiftKey) {
        if (active === first) {
          e.preventDefault()
          last.focus()
        }
      } else if (active === last) {
        e.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [close])

  const handleServiceChange = (nextSlug: string) => {
    const nextService = getService(nextSlug) ?? services[0]
    setServiceSlug(nextService.slug)

    if (selectedSlotId) {
      const stillValid = findAvailableSlot(sampleDays, nextService.slug, selectedSlotId)
      if (!stillValid) {
        setSelectedSlotId('')
        const msg = `Your previous time is unavailable for ${nextService.name}. Please choose another sample time.`
        setSlotNotice(msg)
        setLiveAnnouncement(msg)
        return
      }
    }

    setSlotNotice('')
    setLiveAnnouncement(`Service updated to ${nextService.name}, $${nextService.price} sample.`)
  }

  const validateContact = (nextForm: typeof form): ContactErrors => {
    const nextErrors: ContactErrors = {}
    if (!nextForm.first.trim()) nextErrors.first = 'Please enter a sample first name.'
    if (!nextForm.last.trim()) nextErrors.last = 'Please enter a sample last name.'
    if (!emailRegex.test(nextForm.email.trim())) {
      nextErrors.email = 'Please enter a valid sample email (for example, jordan.sample@example.com).'
    }
    return nextErrors
  }

  const handleUseSampleDetails = () => {
    setForm({
      first: SAMPLE_CONTACT.first,
      last: SAMPLE_CONTACT.last,
      email: SAMPLE_CONTACT.email,
    })
    setErrors({})
    setLiveAnnouncement(
      'Sample details filled in using Jordan Sample and jordan.sample@example.com. No real information is needed.',
    )
  }

  const handleStep2Submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const nextErrors = validateContact(form)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setLiveAnnouncement('Please fix the highlighted fields before continuing.')
      if (nextErrors.first) firstInputRef.current?.focus()
      else if (nextErrors.last) lastInputRef.current?.focus()
      else if (nextErrors.email) emailInputRef.current?.focus()
      return
    }

    setStep(3)
  }

  return (
    <div
      className="overlay"
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        ref={dialogRef}
        className="booking-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        aria-describedby="booking-demo-notice"
      >
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {liveAnnouncement}
        </div>

        <div className="booking-header-fixed">
          <div className="booking-top">
            <div>
              <span className="eyebrow">DEMO BOOKING PREVIEW</span>
              <h2 id="booking-title">Try demo booking</h2>
            </div>
            <button
              type="button"
              className="icon-button dialog-close-btn"
              onClick={close}
              aria-label="Close demo booking"
            >
              <X size={22} aria-hidden="true" />
            </button>
          </div>

          <div id="booking-demo-notice" className="demo-notice">
            Frontend demo only — no real information required or saved, and no appointment or
            payment will be created.
          </div>

          {!done && (
            <div className="steps" aria-label="Booking progress">
              {stepLabels.map((label, i) => {
                const index = i + 1
                const stateClass = step === index ? 'active' : step > index ? 'complete' : ''
                return (
                  <div
                    className={stateClass}
                    key={label}
                    aria-current={step === index ? 'step' : undefined}
                  >
                    <span>
                      {step > index ? <Check size={13} aria-hidden="true" /> : index}
                    </span>
                    {label}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {done ? (
          <>
            <div className="booking-body-scroll">
              <div className="confirmation">
                <div className="success-mark" aria-hidden="true">
                  <Check size={26} />
                </div>
                <h3 ref={stepHeadingRef} tabIndex={-1} className="step-heading">
                  Demo walkthrough complete.
                </h3>
                <p>
                  No appointment was reserved, no payment was taken, and no information was saved or
                  sent to a clinic.
                </p>
                {selectedSlot && (
                  <div className="confirmation-recap">
                    <div>
                      <span>Sample service</span>
                      <strong>
                        {service.name} · ${service.price}
                      </strong>
                    </div>
                    <div>
                      <span>Sample time</span>
                      <strong>
                        {selectedSlot.dayLabel} · {selectedSlot.time} ({BOOKING_TIMEZONE})
                      </strong>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="booking-footer-fixed booking-footer-end">
              <button type="button" className="primary-button" onClick={close}>
                <span>Close demo</span>
              </button>
            </div>
          </>
        ) : step === 1 ? (
          <>
            <div className="booking-body-scroll">
              <div className="flow-content">
                <h3 ref={stepHeadingRef} tabIndex={-1} className="step-heading">
                  Choose a sample day and time
                </h3>

                <label className="service-select" htmlFor="booking-service">
                  <span className="muted-label">SERVICE (SAMPLE PRICING)</span>
                  <select
                    id="booking-service"
                    value={service.slug}
                    onChange={(e) => handleServiceChange(e.target.value)}
                  >
                    {services.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.name} · ${s.price} (sample)
                      </option>
                    ))}
                  </select>
                </label>

                <p className="flow-note">
                  Next three non-past sample days in {BOOKING_TIMEZONE} (fixed for this session).
                  Treatment is subject to clinical assessment.
                </p>

                {slotNotice && (
                  <div className="slot-notice" role="status">
                    {slotNotice}
                  </div>
                )}

                <div
                  className="slot-grid"
                  role="group"
                  aria-label={`Sample appointment times in ${BOOKING_TIMEZONE}`}
                >
                  {dayGrid.map((day) => (
                    <div className="date-group" key={day.isoDate}>
                      <div className="date-group-head">
                        <strong>{day.label}</strong>
                        <span>{day.relativeLabel}</span>
                      </div>
                      {day.slots.map((slot) => {
                        const isSelected = selectedSlot?.id === slot.id
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            className={
                              !slot.available
                                ? 'slot unavailable'
                                : isSelected
                                  ? 'slot selected'
                                  : 'slot'
                            }
                            onClick={() => {
                              if (!slot.available) return
                              setSelectedSlotId(slot.id)
                              setSlotNotice('')
                            }}
                            disabled={!slot.available}
                            aria-pressed={slot.available ? isSelected : undefined}
                            aria-label={
                              slot.available
                                ? `${day.label}, ${slot.time}`
                                : `${day.label}, ${slot.time}, unavailable`
                            }
                          >
                            <span className="slot-time">
                              {isSelected && <Check size={13} aria-hidden="true" />}
                              {slot.time}
                            </span>
                            {!slot.available && (
                              <span className="slot-unavail-tag">Unavailable</span>
                            )}
                          </button>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="booking-footer-fixed">
              <p id="step1-continue-hint" className="footer-hint">
                {selectedSlot
                  ? `Selected: ${selectedSlot.dayLabel} · ${selectedSlot.time} — ${service.name} ($${service.price})`
                  : 'Choose a sample appointment time to continue.'}
              </p>
              <PrimaryButton
                className="flow-button"
                onClick={() => selectedSlot && setStep(2)}
                disabled={!selectedSlot}
                aria-describedby="step1-continue-hint"
              >
                Continue
              </PrimaryButton>
            </div>
          </>
        ) : step === 2 ? (
          <>
            <div className="booking-body-scroll">
              <div className="flow-content">
                <h3 ref={stepHeadingRef} tabIndex={-1} className="step-heading">
                  Sample contact details
                </h3>

                {selectedSlot && (
                  <div className="service-summary">
                    <div>
                      <span className="muted-label">SELECTED SAMPLE VISIT</span>
                      <strong>
                        {service.name} · ${service.price}
                      </strong>
                      <span className="summary-sub">
                        {selectedSlot.dayLabel} · {selectedSlot.time} ({BOOKING_TIMEZONE})
                      </span>
                    </div>
                    <button
                      type="button"
                      className="text-button summary-edit-btn"
                      onClick={() => setStep(1)}
                    >
                      <Edit2 size={13} aria-hidden="true" /> Change
                    </button>
                  </div>
                )}

                <div className="sample-fill-row">
                  <span>No real information needed or saved.</span>
                  <button
                    type="button"
                    className="sample-fill-button"
                    onClick={handleUseSampleDetails}
                  >
                    Use sample details
                  </button>
                </div>

                <form id="booking-contact-form" onSubmit={handleStep2Submit} noValidate>
                  <div className="form-grid">
                    <label htmlFor="booking-first">
                      First name
                      <input
                        ref={firstInputRef}
                        id="booking-first"
                        name="first"
                        autoComplete="off"
                        value={form.first}
                        onChange={(e) => {
                          setForm({ ...form, first: e.target.value })
                          if (errors.first) setErrors((prev) => ({ ...prev, first: undefined }))
                        }}
                        aria-required="true"
                        aria-invalid={!!errors.first}
                        aria-describedby={errors.first ? 'booking-first-error' : undefined}
                        placeholder="Jordan"
                      />
                      {errors.first && (
                        <span id="booking-first-error" className="field-error" role="alert">
                          {errors.first}
                        </span>
                      )}
                    </label>

                    <label htmlFor="booking-last">
                      Last name
                      <input
                        ref={lastInputRef}
                        id="booking-last"
                        name="last"
                        autoComplete="off"
                        value={form.last}
                        onChange={(e) => {
                          setForm({ ...form, last: e.target.value })
                          if (errors.last) setErrors((prev) => ({ ...prev, last: undefined }))
                        }}
                        aria-required="true"
                        aria-invalid={!!errors.last}
                        aria-describedby={errors.last ? 'booking-last-error' : undefined}
                        placeholder="Sample"
                      />
                      {errors.last && (
                        <span id="booking-last-error" className="field-error" role="alert">
                          {errors.last}
                        </span>
                      )}
                    </label>

                    <label className="full" htmlFor="booking-email">
                      Email address
                      <input
                        ref={emailInputRef}
                        id="booking-email"
                        name="email"
                        type="email"
                        autoComplete="off"
                        value={form.email}
                        onChange={(e) => {
                          setForm({ ...form, email: e.target.value })
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
                        }}
                        aria-required="true"
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? 'booking-email-error' : undefined}
                        placeholder="jordan.sample@example.com"
                      />
                      {errors.email && (
                        <span id="booking-email-error" className="field-error" role="alert">
                          {errors.email}
                        </span>
                      )}
                    </label>
                  </div>
                </form>
              </div>
            </div>

            <div className="booking-footer-fixed">
              <div className="flow-actions">
                <button type="button" className="back-button" onClick={() => setStep(1)}>
                  Back
                </button>
                <PrimaryButton type="submit" form="booking-contact-form">
                  Review demo
                </PrimaryButton>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="booking-body-scroll">
              <div className="flow-content">
                <h3 ref={stepHeadingRef} tabIndex={-1} className="step-heading">
                  Review demo summary
                </h3>

                <div className="review-list">
                  <div>
                    <div className="review-label-col">
                      <span>Service (sample)</span>
                      <button
                        type="button"
                        className="inline-edit-btn"
                        onClick={() => setStep(1)}
                      >
                        Edit
                      </button>
                    </div>
                    <strong>
                      {service.name} · ${service.price}
                    </strong>
                  </div>

                  <div>
                    <div className="review-label-col">
                      <span>Sample appointment</span>
                      <button
                        type="button"
                        className="inline-edit-btn"
                        onClick={() => setStep(1)}
                      >
                        Edit
                      </button>
                    </div>
                    <strong>
                      {selectedSlot
                        ? `${selectedSlot.dayLabel} · ${selectedSlot.time}`
                        : 'Not selected'}
                      <span className="review-sub">{BOOKING_TIMEZONE}</span>
                    </strong>
                  </div>

                  <div>
                    <div className="review-label-col">
                      <span>Sample contact</span>
                      <button
                        type="button"
                        className="inline-edit-btn"
                        onClick={() => setStep(2)}
                      >
                        Edit
                      </button>
                    </div>
                    <strong>
                      {form.first} {form.last}
                      <span className="review-sub">{form.email}</span>
                    </strong>
                  </div>
                </div>

                <div className="review-note">
                  <Check size={17} aria-hidden="true" />
                  <span>
                    Includes: {service.includes.join(', ')}. Treatment is subject to clinical
                    assessment.
                  </span>
                </div>

                <p className="flow-note review-disclaimer">
                  Prototype review only: completing this demo will not reserve an appointment,
                  collect payment, save details, or send an email.
                </p>
              </div>
            </div>

            <div className="booking-footer-fixed">
              <div className="flow-actions">
                <button type="button" className="back-button" onClick={() => setStep(2)}>
                  Back
                </button>
                <PrimaryButton onClick={() => setDone(true)}>Complete demo</PrimaryButton>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
