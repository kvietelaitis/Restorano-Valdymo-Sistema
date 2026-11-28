import { useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

const control =
  'w-full rounded-md border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground/70 ' +
  'transition-[border-color,box-shadow] duration-150 outline-none ' +
  'focus:border-primary focus:ring-3 focus:ring-primary/15 disabled:opacity-60 aria-[invalid=true]:border-danger'

export const Input = ({ className, ...p }) => <input className={cn(control, 'h-10', className)} {...p} />
export const Textarea = ({ className, ...p }) => <textarea className={cn(control, 'min-h-24 py-2 resize-y', className)} {...p} />

export function Select({ className, children, ...p }) {
  return (
    <div className="relative">
      <select className={cn(control, 'h-10 appearance-none pr-9 cursor-pointer', className)} {...p}>{children}</select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
}

export const Label = ({ className, ...p }) => <label className={cn('text-sm font-medium', className)} {...p} />

/**
 * Label + control + hint/error, laid out consistently. `children` is a render function receiving
 * the id and aria props so the control is properly associated with its label and error message.
 */
export function Field({ label, hint, error, required, className, children }) {
  const id = useId()
  const msgId = `${id}-msg`
  return (
    <div className={cn('grid content-start gap-1.5', className)}>
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-primary" aria-hidden> *</span>}
      </Label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': hint || error ? msgId : undefined, required })}
      {(error || hint) && (
        <p id={msgId} className={cn('text-xs', error ? 'text-danger animate-fade-in' : 'text-muted-foreground')}>
          {error || hint}
        </p>
      )}
    </div>
  )
}

export function Checkbox({ label, description, className, ...p }) {
  const id = useId()
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 size-4 cursor-pointer rounded border-input accent-[var(--color-olive)]"
        {...p}
      />
      <label htmlFor={id} className="grid cursor-pointer gap-0.5 text-sm">
        <span className="font-medium">{label}</span>
        {description && <span className="text-muted-foreground">{description}</span>}
      </label>
    </div>
  )
}

/** Segmented radio group (e.g. "Vietoje / Išsinešimui"). */
export function RadioCards({ name, value, onChange, options, legend }) {
  return (
    <fieldset className="grid gap-1.5">
      <legend className="mb-1.5 text-sm font-medium">{legend}</legend>
      <div className="grid grid-cols-2 gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              'flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2.5 text-sm transition-colors',
              value === o.value ? 'border-primary bg-primary-soft text-primary' : 'border-input bg-card hover:bg-muted',
            )}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value}
              onChange={() => onChange(o.value)} className="sr-only" />
            {o.icon}
            <span className="font-medium">{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
