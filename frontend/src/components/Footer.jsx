import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { Restaurants } from '../lib/api'
import { LogoMark } from './Logo'

export function Footer() {
  const [locations, setLocations] = useState([])
  useEffect(() => { Restaurants.list().then(setLocations).catch(() => {}) }, [])

  return (
    <footer className="mt-20 bg-wood text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="flex items-center gap-2.5 text-primary">
            <LogoMark />
            <span className="font-serif text-2xl font-semibold text-cream">Smuklė</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/70">
            Tradicinė lietuviška virtuvė nuo 1998-ųjų. Gaminame iš vietinių ūkininkų produktų – taip, kaip gamindavo močiutės.
          </p>
        </div>

        <div className="md:col-span-5">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-cream/60">Mūsų vietos</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {locations.map((l) => (
              <li key={l.id} className="text-sm">
                <Link to={`/vietos/${l.id}`} className="font-medium text-cream decoration-primary decoration-2 underline-offset-4 transition-colors hover:underline">
                  {l.name}
                </Link>
                <p className="mt-1 flex items-start gap-1.5 text-cream/60"><MapPin aria-hidden className="mt-0.5 size-3.5 shrink-0" />{l.address}</p>
                {l.openingHours && <p className="mt-0.5 flex items-start gap-1.5 text-cream/60"><Clock aria-hidden className="mt-0.5 size-3.5 shrink-0" />{l.openingHours}</p>}
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-cream/60">Kontaktai</h2>
          <ul className="mt-4 grid gap-2.5 text-sm">
            <li><a href="tel:+37061234567" className="inline-flex items-center gap-2 text-cream/80 transition-colors hover:text-cream"><Phone aria-hidden className="size-4 text-primary" />+370 612 34567</a></li>
            <li><a href="mailto:info@smukle.lt" className="inline-flex items-center gap-2 text-cream/80 transition-colors hover:text-cream"><Mail aria-hidden className="size-4 text-primary" />info@smukle.lt</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-wood-light">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-cream/60 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} Smuklė. Visos teisės saugomos.</p>
          <p>KTU T120B165 projektas</p>
        </div>
      </div>
    </footer>
  )
}
