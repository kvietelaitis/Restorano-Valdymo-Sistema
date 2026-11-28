import { cn } from '../../lib/utils'

export const Card = ({ className, ...p }) => (
  <div className={cn('rounded-lg border border-border bg-card shadow-[0_1px_2px_rgb(43_33_26/0.04)]', className)} {...p} />
)
export const CardHeader = ({ className, ...p }) => <div className={cn('p-5 pb-3', className)} {...p} />
export const CardTitle = ({ className, ...p }) => <h3 className={cn('text-lg font-semibold leading-tight', className)} {...p} />
export const CardDescription = ({ className, ...p }) => <p className={cn('text-sm text-muted-foreground', className)} {...p} />
export const CardContent = ({ className, ...p }) => <div className={cn('p-5 pt-0', className)} {...p} />
export const CardFooter = ({ className, ...p }) => <div className={cn('flex items-center gap-2 p-5 pt-0', className)} {...p} />
