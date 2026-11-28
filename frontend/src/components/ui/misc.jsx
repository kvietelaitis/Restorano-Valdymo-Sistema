import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils'

export const Spinner = ({ className }) => <Loader2 aria-hidden className={cn('size-4 animate-spin', className)} />

export function Loading({ label = 'Kraunama…' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
      <Spinner /> {label}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-input px-6 py-12 text-center">
      {Icon && <Icon aria-hidden className="size-8 text-muted-foreground" />}
      <p className="font-serif text-lg font-semibold">{title}</p>
      {children && <div className="max-w-sm text-sm text-muted-foreground">{children}</div>}
    </div>
  )
}

export function Alert({ children, tone = 'danger' }) {
  return (
    <div role="alert" className={cn('animate-fade-in rounded-md px-3 py-2 text-sm',
      tone === 'danger' ? 'bg-danger-soft text-danger' : 'bg-olive-soft text-olive')}>
      {children}
    </div>
  )
}
