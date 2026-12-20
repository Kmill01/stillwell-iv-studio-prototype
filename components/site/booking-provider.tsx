'use client'

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { getSampleBookingDays, type SampleDay } from '@/lib/booking-slots'
import { services } from '@/lib/site-data'
import { BookingFlow } from './booking-flow'

type BookingContextValue = {
  isOpen: boolean
  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void
  openBooking: (serviceSlug?: string, triggerEl?: HTMLElement | null) => void
}

const BookingContext = createContext<BookingContextValue | null>(null)

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [serviceSlug, setServiceSlug] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sampleDays] = useState<SampleDay[]>(() => getSampleBookingDays())

  const invokerRef = useRef<HTMLElement | null>(null)
  const invokerIdRef = useRef<string | null>(null)
  const openedFromMobileMenuRef = useRef(false)

  const openBooking = useCallback((slug?: string, triggerEl?: HTMLElement | null) => {
    const active = triggerEl ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
    invokerRef.current = active
    invokerIdRef.current = active?.id || null
    openedFromMobileMenuRef.current = Boolean(active?.closest('#mobile-menu'))
    setServiceSlug(slug ?? services[0].slug)
  }, [])

  const closeBooking = useCallback(() => {
    setServiceSlug(null)
    requestAnimationFrame(() => {
      if (invokerRef.current && invokerRef.current.isConnected) {
        invokerRef.current.focus()
        return
      }
      if (invokerIdRef.current) {
        const rematch = document.getElementById(invokerIdRef.current)
        if (rematch instanceof HTMLElement) {
          rematch.focus()
          return
        }
      }
      if (openedFromMobileMenuRef.current) {
        const menuToggle = document.querySelector<HTMLElement>('[data-mobile-menu-toggle]')
        if (menuToggle) {
          menuToggle.focus()
          return
        }
      }
      const fallback = document.querySelector<HTMLElement>('#hero-cta button, #service-hero-cta button, main a, main button')
      fallback?.focus()
    })
  }, [])

  const value = useMemo(
    () => ({
      isOpen: serviceSlug !== null,
      mobileMenuOpen,
      setMobileMenuOpen,
      openBooking,
    }),
    [serviceSlug, mobileMenuOpen, openBooking],
  )

  return (
    <BookingContext.Provider value={value}>
      {children}
      {serviceSlug && (
        <BookingFlow
          key={serviceSlug}
          initialServiceSlug={serviceSlug}
          sampleDays={sampleDays}
          close={closeBooking}
        />
      )}
    </BookingContext.Provider>
  )
}

export function useBooking() {
  const context = useContext(BookingContext)
  if (!context) throw new Error('useBooking must be used within BookingProvider')
  return context
}
