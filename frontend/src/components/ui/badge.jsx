import { cn } from '../../lib/utils'

const tones = {
  neutral: 'bg-muted text-muted-foreground',
  primary: 'bg-primary-soft text-primary',
  olive: 'bg-olive-soft text-olive',
  danger: 'bg-danger-soft text-danger',
  dark: 'bg-foreground text-cream',
}

export function Badge({ tone = 'neutral', className, ...p }) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors', tones[tone], className)}
      {...p}
    />
  )
}

const STATUS_TONE = {
  PENDING: 'primary', ACCEPTED: 'olive', PREPARING: 'olive', READY: 'dark', SERVED: 'neutral', CANCELLED: 'danger',
}
export const statusTone = (s) => STATUS_TONE[s] ?? 'neutral'
