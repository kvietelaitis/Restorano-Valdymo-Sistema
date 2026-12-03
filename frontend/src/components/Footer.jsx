import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { Restaurants } from '../lib/api'

export function Footer() {
  const [locations, setLocations] = useState([])
  useEffect(() => { Restaurants.list().then(setLocations).catch(() => {}) }, [])

  return (
    <footer className="mt-20 border-t-4 border-primary bg-wood text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-12">
        <div className="md:col-span-4">
          <p className="font-serif text-2xl font-bold">Smuklė</p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-cream/70">
            Lietuviškos virtuvės restoranai didžiuosiuose šalies miestuose. Dirbame nuo 1998 m.
          </p>
        </div>

        <div className="md:col-span-5">
          <h2 className="text-lg font-bold">Restoranai</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {locations.map((l) => (
              <li key={l.id} className="text-sm">
                <Link to={`/vietos/${l.id}`} className="font-medium text-cream underline decoration-cream/30 hover:decoration-cream">
                  {l.name}
                </Link>
                <p className="mt-1 flex items-start gap-1.5 text-cream/60"><MapPin aria-hidden className="mt-0.5 size-3.5 shrink-0" />{l.address}</p>
                {l.openingHours && <p className="mt-0.5 flex items-start gap-1.5 text-cream/60"><Clock aria-hidden className="mt-0.5 size-3.5 shrink-0" />{l.openingHours}</p>}
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h2 className="text-lg font-bold">Kontaktai</h2>
          <ul className="mt-4 grid gap-2.5 text-sm">
            <li><a href="tel:+37061234567" className="inline-flex items-center gap-2 text-cream/80 transition-colors hover:text-cream"><Phone aria-hidden className="size-4" />+370 612 34567</a></li>
            <li><a href="mailto:info@smukle.lt" className="inline-flex items-center gap-2 text-cream/80 transition-colors hover:text-cream"><Mail aria-hidden className="size-4" />info@smukle.lt</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-wood-light">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-cream/60 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} Smuklė. Visos teisės saugomos.</p>
          <p>KTU T120B165 projektas · <Link to="/apie#nuotraukos" className="underline hover:text-cream">Nuotraukų autoriai</Link></p>
        </div>
      </div>
    </footer>
  )
}
