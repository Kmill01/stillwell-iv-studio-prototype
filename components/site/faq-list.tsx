'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { faqs } from '@/lib/site-data'

export function FaqList() {
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  return (
    <>
      {faqs.map(([q, a], i) => {
        const isOpen = openFaq === i
        return (
          <div className="faq-item" key={q}>
            <button
              id={`faq-btn-${i}`}
              className={isOpen ? 'active' : undefined}
              aria-expanded={isOpen}
              aria-controls={`faq-answer-${i}`}
              onClick={() => setOpenFaq(isOpen ? null : i)}
            >
              <span>{q}</span>
              <ChevronDown
                className={isOpen ? 'rotated' : undefined}
                size={20}
                aria-hidden="true"
              />
            </button>
            <div
              id={`faq-answer-${i}`}
              role="region"
              aria-labelledby={`faq-btn-${i}`}
              className={`faq-answer ${isOpen ? 'open' : ''}`}
            >
              <div className="faq-answer-inner">
                <p>{a}</p>
              </div>
            </div>
          </div>
        )
      })}
    </>
  )
}
