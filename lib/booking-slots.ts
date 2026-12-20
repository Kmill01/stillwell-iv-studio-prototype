export const BOOKING_TIMEZONE = 'America/Chicago' as const

export const SAMPLE_TIMES = ['9:00 AM', '11:30 AM', '2:00 PM'] as const

export const SAMPLE_CONTACT = {
  first: 'Jordan',
  last: 'Sample',
  email: 'jordan.sample@example.com',
} as const

export type SampleDay = {
  isoDate: string
  label: string
  relativeLabel: string
}

export type SampleSlot = {
  id: string
  isoDate: string
  dayLabel: string
  time: string
  available: boolean
}

export type SampleDayWithSlots = SampleDay & {
  slots: SampleSlot[]
}

const UNAVAILABLE_BY_SERVICE: Record<string, { dayIndex: number; timeIndex: number }> = {
  'iv-hydration': { dayIndex: 2, timeIndex: 2 },
  'hydration-electrolytes': { dayIndex: 1, timeIndex: 1 },
  consultation: { dayIndex: 0, timeIndex: 0 },
}

function getChicagoDateParts(date: Date) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: BOOKING_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

  const parts = Object.fromEntries(
    formatter.formatToParts(date).map((part) => [part.type, part.value]),
  )

  const year = Number(parts.year)
  const month = Number(parts.month)
  const day = Number(parts.day)
  const rawHour = Number(parts.hour)
  const hour = rawHour === 24 ? 0 : rawHour
  const minute = Number(parts.minute)

  return { year, month, day, hour, minute }
}

function formatChicagoDay(utcNoonDate: Date) {
  const label = new Intl.DateTimeFormat('en-US', {
    timeZone: BOOKING_TIMEZONE,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(utcNoonDate)

  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: BOOKING_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(utcNoonDate)
      .map((part) => [part.type, part.value]),
  )

  return {
    isoDate: `${parts.year}-${parts.month}-${parts.day}`,
    label,
  }
}

/**
 * Returns the next three strictly non-past sample days in America/Chicago.
 * If local Chicago time is at or after 9:00 AM (the earliest sample slot),
 * starts on the next calendar day so every displayed time slot is in the future.
 */
export function getSampleBookingDays(now: Date = new Date()): SampleDay[] {
  const { year, month, day, hour } = getChicagoDateParts(now)
  const startOffset = hour >= 9 ? 1 : 0

  return [0, 1, 2].map((index) => {
    const dayOffset = startOffset + index
    // 18:00 UTC is always 12:00 PM CST or 1:00 PM CDT in America/Chicago, avoiding DST edge drift.
    const anchor = new Date(Date.UTC(year, month - 1, day + dayOffset, 18, 0, 0))
    const { isoDate, label } = formatChicagoDay(anchor)

    const relativeLabel =
      dayOffset === 0
        ? 'Today (sample)'
        : dayOffset === 1
          ? 'Tomorrow (sample)'
          : `Sample day ${index + 1}`

    return {
      isoDate,
      label,
      relativeLabel,
    }
  })
}

export function makeSlotId(isoDate: string, time: string) {
  return `${isoDate}|${time}`
}

export function getUnavailableTarget(serviceSlug: string) {
  return UNAVAILABLE_BY_SERVICE[serviceSlug] ?? { dayIndex: 2, timeIndex: 2 }
}

export function getSampleGridForService(days: SampleDay[], serviceSlug: string): SampleDayWithSlots[] {
  const unavailable = getUnavailableTarget(serviceSlug)

  return days.map((day, dayIndex) => ({
    ...day,
    slots: SAMPLE_TIMES.map((time, timeIndex) => ({
      id: makeSlotId(day.isoDate, time),
      isoDate: day.isoDate,
      dayLabel: day.label,
      time,
      available: !(dayIndex === unavailable.dayIndex && timeIndex === unavailable.timeIndex),
    })),
  }))
}

export function findAvailableSlot(
  days: SampleDay[],
  serviceSlug: string,
  slotId: string,
): SampleSlot | null {
  if (!slotId) return null
  const grid = getSampleGridForService(days, serviceSlug)
  for (const day of grid) {
    const match = day.slots.find((slot) => slot.id === slotId && slot.available)
    if (match) return match
  }
  return null
}
