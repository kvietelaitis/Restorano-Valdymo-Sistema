import { cn } from '../../lib/utils'

const variants = {
  default: 'bg-primary text-primary-foreground border border-primary-hover hover:bg-primary-hover',
  secondary: 'bg-muted text-foreground hover:bg-border',
  outline: 'border border-foreground/70 bg-transparent hover:bg-muted',
  ghost: 'hover:bg-muted',
  dark: 'text-cream hover:bg-wood-light',
  'outline-dark': 'border border-cream/50 text-cream hover:bg-wood-light',
  danger: 'bg-danger text-white hover:bg-danger/90',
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
    'inline-flex items-center justify-center whitespace-nowrap rounded-sm font-medium',
    'transition-colors duration-100',
    'disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
    variants[variant], sizes[size], className,
  )
}

export function Button({ variant, size, className, type = 'button', ...props }) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />
}
