'use client'

import { DEMO_CTA_LABEL } from '@/lib/site-data'
import { useBooking } from './booking-provider'
import { PrimaryButton } from './primary-button'

export function BookButton({
  serviceSlug,
  children = DEMO_CTA_LABEL,
  className,
  id,
  onClick,
}: {
  serviceSlug?: string
  children?: React.ReactNode
  className?: string
  id?: string
  onClick?: () => void
}) {
  const { openBooking } = useBooking()
  return (
    <PrimaryButton
      id={id}
      className={className}
      onClick={(e) => {
        const trigger = e.currentTarget
        onClick?.()
        openBooking(serviceSlug, trigger)
      }}
    >
      {children}
    </PrimaryButton>
  )
}
