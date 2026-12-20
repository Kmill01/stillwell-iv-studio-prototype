'use client'

import { useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { SAMPLE_CONTACT } from '@/lib/booking-slots'
import { PrimaryButton } from './primary-button'

type ContactValues = {
  name: string
  email: string
  topic: string
  message: string
}

type ContactErrors = Partial<Record<'name' | 'email' | 'message', string>>

const initialValues: ContactValues = {
  name: '',
  email: '',
  topic: 'general',
  message: '',
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ContactForm() {
  const [values, setValues] = useState<ContactValues>(initialValues)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [statusMessage, setStatusMessage] = useState('')
  const [submittedName, setSubmittedName] = useState<string | null>(null)
  const [liveNotice, setLiveNotice] = useState('')

  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)

  const validate = (next: ContactValues): ContactErrors => {
    const found: ContactErrors = {}
    if (next.name.trim().length < 2) found.name = 'Please enter a sample name (at least 2 characters).'
    if (!emailPattern.test(next.email.trim())) found.email = 'Please enter a valid sample email address.'
    if (next.message.trim().length < 10) found.message = 'Please write at least 10 characters.'
    return found
  }

  const handleUseSample = () => {
    setValues({
      name: `${SAMPLE_CONTACT.first} ${SAMPLE_CONTACT.last}`,
      email: SAMPLE_CONTACT.email,
      topic: 'booking',
      message: 'This is a sample prototype question about what to expect at a visit.',
    })
    setErrors({})
    setStatusMessage('')
    setLiveNotice('Sample contact details filled using reserved example.com address.')
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setStatusMessage('Please fix the highlighted fields.')
      if (nextErrors.name) nameRef.current?.focus()
      else if (nextErrors.email) emailRef.current?.focus()
      else if (nextErrors.message) messageRef.current?.focus()
      return
    }

    setStatusMessage('')
    setSubmittedName(values.name.trim().split(' ')[0] || 'there')
  }

  if (submittedName) {
    return (
      <div className="contact-card confirmation" role="status" aria-live="polite">
        <div className="success-mark">
          <Check size={24} aria-hidden="true" />
        </div>
        <h2>Demo validation complete.</h2>
        <p>
          Thanks, {submittedName}. Because this is a no-send frontend prototype, your message was
          validated locally and was not sent, emailed, or saved.
        </p>
        <button
          type="button"
          className="text-button"
          onClick={() => {
            setSubmittedName(null)
            setValues(initialValues)
            setErrors({})
            setLiveNotice('')
          }}
        >
          Reset demo form
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="contact-card" noValidate>
      <div className="demo-notice">
        No-send demo form — validated in your browser only. Do not include real medical or personal
        information.
      </div>

      <div className="sample-fill-row">
        <span>Testing the form?</span>
        <button type="button" className="sample-fill-button" onClick={handleUseSample}>
          Use sample details
        </button>
      </div>

      <div className="sr-only" aria-live="polite">
        {liveNotice}
      </div>

      <div className="form-grid">
        <label htmlFor="contact-name">
          Name
          <input
            ref={nameRef}
            id="contact-name"
            name="name"
            autoComplete="off"
            value={values.name}
            onChange={(e) => {
              const next = { ...values, name: e.target.value }
              setValues(next)
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
            }}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            placeholder="Jordan Sample"
          />
          {errors.name && (
            <span id="contact-name-error" className="field-error">
              {errors.name}
            </span>
          )}
        </label>

        <label htmlFor="contact-email">
          Email address
          <input
            ref={emailRef}
            id="contact-email"
            name="email"
            type="email"
            autoComplete="off"
            value={values.email}
            onChange={(e) => {
              const next = { ...values, email: e.target.value }
              setValues(next)
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
            }}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            placeholder="jordan.sample@example.com"
          />
          {errors.email && (
            <span id="contact-email-error" className="field-error">
              {errors.email}
            </span>
          )}
        </label>

        <label className="full" htmlFor="contact-topic">
          Topic
          <select
            id="contact-topic"
            name="topic"
            value={values.topic}
            onChange={(e) => setValues({ ...values, topic: e.target.value })}
          >
            <option value="general">General question</option>
            <option value="booking">Booking &amp; availability</option>
            <option value="pricing">Sample pricing</option>
            <option value="other">Something else</option>
          </select>
        </label>

        <label className="full" htmlFor="contact-message">
          Message
          <textarea
            ref={messageRef}
            id="contact-message"
            name="message"
            rows={5}
            value={values.message}
            onChange={(e) => {
              const next = { ...values, message: e.target.value }
              setValues(next)
              if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }))
            }}
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? 'contact-message-error' : undefined}
            placeholder="Write a sample question (nothing will be sent)..."
          />
          {errors.message && (
            <span id="contact-message-error" className="field-error">
              {errors.message}
            </span>
          )}
        </label>
      </div>

      {statusMessage && (
        <p className="form-status" role="alert">
          {statusMessage}
        </p>
      )}

      <PrimaryButton type="submit">Validate demo message</PrimaryButton>
    </form>
  )
}
