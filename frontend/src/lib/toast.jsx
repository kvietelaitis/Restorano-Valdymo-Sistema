import { createContext, useCallback, useContext, useState } from 'react'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import { cn } from './utils'

const ToastContext = createContext(() => {})

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const toast = useCallback((message, tone = 'success') => {
    const id = Math.random()
    setToasts((t) => [...t, { id, message, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500)
  }, [])
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6">
        {toasts.map((t) => (
          <div key={t.id} className={cn(
            'pointer-events-auto flex w-full max-w-sm animate-fade-in items-start gap-2 rounded-sm border border-foreground/60 bg-card px-4 py-3 text-sm',
            t.tone === 'error' ? 'border-danger/30' : 'border-border',
          )}>
            {t.tone === 'error'
              ? <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-danger" />
              : <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-olive" />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
