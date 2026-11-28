import { cn } from '../../lib/utils'

const variants = {
  default: 'bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover',
  secondary: 'bg-muted text-foreground hover:bg-border',
  outline: 'border border-input bg-card hover:bg-muted',
  ghost: 'hover:bg-muted',
  olive: 'bg-olive text-cream hover:bg-olive/90',
  danger: 'bg-danger text-white hover:bg-danger/90',
  link: 'text-primary underline-offset-4 hover:underline px-0 h-auto',
}
const sizes = {
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-6 text-base gap-2',
  icon: 'h-10 w-10',
  'icon-sm': 'h-8 w-8',
}

export function buttonClass({ variant = 'default', size = 'md', className } = {}) {
  return cn(
    'inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium',
    'transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98]',
    'disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
    variants[variant], sizes[size], className,
  )
}

export function Button({ variant, size, className, type = 'button', ...props }) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />
}
