import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useLocationContext } from '../lib/location'
import { HERO_PHOTO } from '../lib/photos'
import { LocationList } from '../components/LocationDialog'

/** Entry page: first ask which location the visitor is at (like restaurant-chain sites), then show its menu. */
export function Home() {
  const { location, selectLocation } = useLocationContext()
  const [params] = useSearchParams()
  const navigate = useNavigate()

  if (location && !params.has('keisti')) return <Navigate to={`/vietos/${location.id}`} replace />

  return (
    <>
      <section className="torn-bottom relative bg-wood">
        <img src={HERO_PHOTO.src} alt="Cepelinai su spirgučių padažu" width="1800" height="1144"
          className="h-64 w-full object-cover opacity-80 sm:h-80 md:h-[26rem]" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-wood/90 to-transparent pb-10 pt-16">
          <div className="mx-auto max-w-6xl px-4 text-cream sm:px-6">
            <h1 className="text-4xl sm:text-5xl">Smuklė</h1>
            <p className="mt-1 text-lg text-cream/85">Lietuviška virtuvė. Kaunas ir Klaipėda.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h2 className="text-3xl">Restoranai</h2>
        <div className="rule mb-6 mt-2" />
        <p className="mb-5 text-muted-foreground">Pasirinkite restoraną – parodysime jo meniu. Užsakyti galite iš anksto arba prie staliuko.</p>
        <LocationList columns onPick={(l) => { selectLocation(l.id); navigate(`/vietos/${l.id}`) }} />
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
        <h2 className="text-3xl">Kaip užsakyti</h2>
        <div className="rule mb-6 mt-2" />
        <ol className="grid gap-6 md:grid-cols-3">
          {[
            ['Pasirinkite restoraną', 'Kiekvienas restoranas turi savo meniu ir kainas.'],
            ['Įsidėkite patiekalus', 'Krepšelyje galite parašyti pastabą virtuvei, pvz., apie alergijas.'],
            ['Pateikite užsakymą', 'Jei sėdite restorane, nuskenuokite QR kodą ant staliuko – užsakymą atneš prie jo.'],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-3">
              <span className="font-serif text-3xl font-bold leading-none text-primary">{i + 1}.</span>
              <div>
                <h3 className="text-lg font-bold">{t}</h3>
                <p className="mt-0.5 text-muted-foreground">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
