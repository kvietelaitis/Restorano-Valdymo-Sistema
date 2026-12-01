import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Header } from './Header'
import { Footer } from './Footer'
import { CartSheet } from './CartSheet'
import { LocationDialog } from './LocationDialog'

export function Layout() {
  const { pathname } = useLocation()
  useEffect(() => window.scrollTo(0, 0), [pathname])
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2">
        Pereiti prie turinio
      </a>
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartSheet />
      <LocationDialog />
    </div>
  )
}

/** Shared page container – keeps every page on the same horizontal grid. */
export function Page({ children, className = '' }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 ${className}`}>{children}</div>
}

export function PageHeader({ eyebrow, title, children, actions }) {
  return (
    <div className="mb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {eyebrow && <p className="text-sm text-muted-foreground">{eyebrow}</p>}
          <h1 className="text-4xl">{title}</h1>
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      <div className="rule mt-2" />
      {children && <p className="mt-3 max-w-2xl text-muted-foreground">{children}</p>}
    </div>
  )
}
