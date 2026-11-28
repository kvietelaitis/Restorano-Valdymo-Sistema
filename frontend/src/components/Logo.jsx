import { cn } from '../lib/utils'

export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn('size-8 shrink-0', className)}>
      <rect width="32" height="32" rx="7" fill="currentColor" />
      <path d="M8 15h16a8 8 0 0 1-16 0Z" fill="none" stroke="var(--color-primary-foreground)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M13 10c0-1.5 1.5-1.5 1.5-3M18 10c0-1.5 1.5-1.5 1.5-3" fill="none" stroke="var(--color-primary-foreground)" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M11 25h10" stroke="var(--color-primary-foreground)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
