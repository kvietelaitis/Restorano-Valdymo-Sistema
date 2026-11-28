import { cn, STATUSES } from '../lib/utils'

const FLOW = ['PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED']

/** Horizontal progress of an order through the kitchen. */
export function OrderProgress({ status }) {
  if (status === 'CANCELLED') return null
  const current = FLOW.indexOf(status)
  return (
    <ol className="grid grid-cols-5 gap-1" aria-label="Užsakymo eiga">
      {FLOW.map((s, i) => {
        const done = i <= current
        return (
          <li key={s} className="grid gap-1.5" aria-current={i === current ? 'step' : undefined}>
            <span className="h-1.5 overflow-hidden rounded-full bg-muted">
              <span className={cn('block h-full rounded-full bg-olive transition-[width] duration-700 ease-out', done ? 'w-full' : 'w-0')} />
            </span>
            <span className={cn('text-[11px] leading-tight sm:text-xs', done ? 'font-medium text-foreground' : 'text-muted-foreground')}>
              {STATUSES.find((x) => x.value === s).label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
