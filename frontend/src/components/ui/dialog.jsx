import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

/**
 * Modal built on the native <dialog> element (focus trap, Esc to close, top layer).
 * side="right" renders it as a sliding sheet (used for the cart).
 */
export function Dialog({ open, onClose, title, description, children, footer, side, size = 'md', className }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])

  const widths = { sm: 'sm:max-w-sm', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' }

  return (
    <dialog
      ref={ref}
      className={cn('modal', side && 'side')}
      aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onClose?.() }}
      onClick={(e) => { if (e.target === ref.current) onClose?.() }}
    >
      {open && (
        <div
          className={cn(
            'modal-panel flex flex-col bg-card text-foreground',
            side
              ? 'fixed inset-y-0 right-0 h-dvh w-screen max-w-md border-l border-foreground/60'
              : cn('fixed left-1/2 top-1/2 max-h-[90dvh] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-sm border border-foreground/60', widths[size]),
            className,
          )}
        >
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <div className="grid gap-1">
              <h2 id={titleId} className="text-xl font-semibold">{title}</h2>
              {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Uždaryti"
              className="-mr-1 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <X className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
          {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-border bg-background/60 px-5 py-3">{footer}</div>}
        </div>
      )}
    </dialog>
  )
}

/** Small confirmation modal. */
export function ConfirmDialog({ open, onClose, onConfirm, title, children, confirmLabel = 'Patvirtinti', danger, busy }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button type="button" onClick={onClose} className="h-10 rounded-md border border-input bg-card px-4 text-sm font-medium transition-colors hover:bg-muted cursor-pointer">
            Atšaukti
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={cn('h-10 rounded-md px-4 text-sm font-medium text-white transition-colors disabled:opacity-50 cursor-pointer',
              danger ? 'bg-danger hover:bg-danger/90' : 'bg-primary hover:bg-primary-hover')}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="text-sm text-muted-foreground">{children}</div>
    </Dialog>
  )
}
