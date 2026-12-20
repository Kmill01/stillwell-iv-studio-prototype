'use client'

import { useEffect, useState } from 'react'
import { services } from '@/lib/site-data'
import { useBooking } from './booking-provider'
import { BookButton } from './book-button'

export function MobileBookingBar({
  watchId,
  serviceSlug = services[0].slug,
  serviceName = services[0].name,
  price = services[0].price,
}: {
  watchId: string
  serviceSlug?: string
  serviceName?: string
  price?: number
}) {
  const { isOpen, mobileMenuOpen } = useBooking()
  const [targetVisible, setTargetVisible] = useState(true)

  useEffect(() => {
    const target = document.getElementById(watchId)
    if (!target) return
    const observer = new IntersectionObserver(
      ([entry]) => setTargetVisible(entry.isIntersecting),
      { threshold: 0.1 },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [watchId])

  if (targetVisible || isOpen || mobileMenuOpen) return null

  return (
    <div className="mobile-booking" role="region" aria-label="Quick demo booking bar">
      <div className="mobile-booking-meta">
        <strong>{serviceName}</strong>
        <small>${price} sample</small>
      </div>
      <BookButton id="mobile-booking-cta" serviceSlug={serviceSlug} />
    </div>
  )
}
