import { cn } from '../../lib/utils'

export const Card = ({ className, ...p }) => (
  <div className={cn('rounded-sm border border-border bg-card', className)} {...p} />
)
