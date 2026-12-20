import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { DEMO_CTA_LABEL } from '@/lib/site-data'
import { cn } from '@/lib/utils'

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { children?: React.ReactNode }

export function PrimaryButton({
  children = DEMO_CTA_LABEL,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={cn('primary-button', className)} {...props}>
      <span>{children}</span>
      <ArrowRight size={16} aria-hidden="true" />
    </button>
  )
}

export function PrimaryLink({
  href,
  children,
  className,
}: {
  href: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <Link href={href} className={cn('primary-button', className)}>
      <span>{children}</span>
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  )
}
