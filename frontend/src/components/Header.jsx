import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, LogIn, LogOut, MapPin, Menu, ShoppingBasket, X, UserRound } from 'lucide-react'
import { useLocationContext } from '../lib/location'
import { useAuth } from '../lib/auth'
import { useCart } from '../lib/cart'
import { cn } from '../lib/utils'
import { Button, buttonClass } from './ui/button'
import { LogoMark } from './Logo'

function useNavItems() {
  const { isAdmin, isClient, isWaiter } = useAuth()
  const { selectedId } = useLocationContext()
  return [
    { to: selectedId ? `/vietos/${selectedId}` : '/', label: 'Meniu' },
    { to: '/apie', label: 'Apie mus' },
    isClient && { to: '/mano-uzsakymai', label: 'Mano užsakymai' },
    isWaiter && { to: '/admin', label: 'Staliukai' },
    isAdmin && { to: '/admin', label: 'Administravimas' },
  ].filter(Boolean)
}

/** Current location; opens the location picker. */
function LocationChip({ className }) {
  const { location, openPicker } = useLocationContext()
  return (
    <button type="button" onClick={openPicker}
      className={cn('flex min-w-0 items-center gap-1.5 rounded-md border border-dashed border-input px-2.5 py-1.5 text-sm transition-colors hover:border-primary hover:bg-card cursor-pointer', className)}
      aria-label={location ? `Vieta: ${location.name}. Keisti vietą` : 'Pasirinkti vietą'}>
      <MapPin aria-hidden className="size-4 shrink-0 text-primary" />
      <span className="truncate font-medium">{location ? location.name.replace(/^Smuklė\s+/, '') : 'Pasirinkite vietą'}</span>
      <ChevronDown aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
    </button>
  )
}

export function Header() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const { count, setOpen: openCart, bump } = useCart()
  const items = useNavItems()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => setOpen(false), [location.pathname])

  const onLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-primary" aria-label="Smuklė – pradžia">
          <LogoMark />
          <span className="hidden font-serif text-xl font-semibold text-foreground min-[400px]:inline md:hidden lg:inline">Smuklė</span>
        </Link>

        <LocationChip className="max-w-40 sm:max-w-56" />

        {/* Desktop: horizontal menu (≥ 768px) */}
        <nav aria-label="Pagrindinis meniu" className="ml-2 hidden md:block">
          <ul className="flex items-center gap-1">
            {items.map((i) => (
              <li key={i.to}>
                <NavLink
                  to={i.to}
                  end={i.end}
                  className={({ isActive }) => cn(
                    'whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
                    isActive ? 'bg-foreground text-cream' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  {i.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => openCart(true)} aria-label={`Krepšelis, ${count} prek.`} className="relative">
            <ShoppingBasket className="size-5" />
            {count > 0 && (
              <span key={bump} className="absolute -right-0.5 -top-0.5 grid min-w-5 animate-bump place-items-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground">
                {count}
              </span>
            )}
          </Button>

          <div className="hidden items-center gap-2 md:flex">
            {user ? (
              <>
                <span className="flex items-center gap-2 text-sm">
                  <span aria-hidden className="grid size-8 place-items-center rounded-full bg-olive-soft font-semibold text-olive">
                    {user.name.charAt(0)}
                  </span>
                  <span className="hidden max-w-32 truncate font-medium lg:inline">{user.name}</span>
                </span>
                <Button variant="ghost" size="icon" onClick={onLogout} aria-label="Atsijungti" title="Atsijungti">
                  <LogOut className="size-4" />
                </Button>
              </>
            ) : (
              <Link to="/prisijungti" className={buttonClass({ variant: 'outline', size: 'sm' })}>
                <LogIn className="size-4" /> Prisijungti
              </Link>
            )}
          </div>

          {/* Mobile: hamburger (< 768px) */}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Uždaryti meniu' : 'Atidaryti meniu'} aria-expanded={open} aria-controls="mobile-menu">
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      <div id="mobile-menu" className={cn('grid transition-[grid-template-rows] duration-300 ease-out md:hidden', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden">
          <nav aria-label="Mobilus meniu" className={cn('border-t border-border px-4 py-3 transition-opacity duration-300', open ? 'opacity-100' : 'opacity-0')}>
            <ul className="grid gap-1">
              {items.map((i) => (
                <li key={i.to}>
                  <NavLink to={i.to} end={i.end} tabIndex={open ? 0 : -1}
                    className={({ isActive }) => cn('block rounded-md px-3 py-2.5 font-medium transition-colors',
                      isActive ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted')}>
                    {i.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="mt-3 border-t border-border pt-3">
              {user ? (
                <div className="flex items-center justify-between px-3">
                  <span className="flex items-center gap-2 text-sm font-medium"><UserRound className="size-4" /> {user.name}</span>
                  <Button variant="outline" size="sm" onClick={onLogout} tabIndex={open ? 0 : -1}><LogOut className="size-4" /> Atsijungti</Button>
                </div>
              ) : (
                <Link to="/prisijungti" tabIndex={open ? 0 : -1} className={buttonClass({ className: 'w-full' })}>
                  <LogIn className="size-4" /> Prisijungti
                </Link>
              )}
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}
