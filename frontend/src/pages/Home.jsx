import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { HeartHandshake, QrCode, Wheat } from 'lucide-react'
import { useLocationContext } from '../lib/location'
import { LocationList } from '../components/LocationDialog'
import { Card } from '../components/ui/card'

const FEATURES = [
  { icon: QrCode, title: 'Nuskenuokite QR kodą', text: 'Ant kiekvieno staliuko – QR kodas. Nuskenavus atsidaro meniu, o užsakymas pats „žino“ jūsų staliuką.' },
  { icon: Wheat, title: 'Vietiniai produktai', text: 'Bulvės, mėsa ir pienas – iš ūkių, esančių netoli kiekvienos mūsų vietos.' },
  { icon: HeartHandshake, title: 'Pastabos virtuvei', text: 'Alergijos ar pageidavimai? Parašykite – virėjai atsižvelgs.' },
]

/** Entry page: first ask which location the visitor is at (like restaurant-chain sites), then show its menu. */
export function Home() {
  const { location, selectLocation } = useLocationContext()
  const [params] = useSearchParams()
  const navigate = useNavigate()

  if (location && !params.has('keisti')) return <Navigate to={`/vietos/${location.id}`} replace />

  return (
    <>
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-12 sm:px-6 md:grid-cols-12 md:py-16">
          <div className="animate-fade-up md:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Tradicinė lietuviška virtuvė</p>
            <h1 className="mt-3 text-4xl font-semibold leading-[1.1] sm:text-5xl">
              Kaip pas močiutę – <span className="italic text-primary">tik be eilių</span>
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">
              Pasirinkite „Smuklės“ vietą – parodysime jos meniu, kainas ir galėsite užsakyti tiesiai nuo staliuko.
            </p>
            <img src="/img/hero.svg" alt="Molinis puodas su cepelinais ir duonos kepalas ant medinės lentos"
              width="560" height="420" className="mt-8 hidden w-full max-w-md rounded-xl md:block" />
          </div>

          <Card className="animate-fade-up p-5 [animation-delay:100ms] sm:p-6 md:col-span-6">
            <h2 className="text-2xl font-semibold">Kurioje vietoje valgysite?</h2>
            <p className="mb-5 mt-1 text-sm text-muted-foreground">Pasirinkimą įsiminsime – vėliau jį pakeisite viršuje esančiu mygtuku.</p>
            <LocationList onPick={(l) => { selectLocation(l.id); navigate(`/vietos/${l.id}`) }} />
          </Card>
        </div>
      </section>

      <section aria-label="Privalumai" className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-olive-soft text-olive"><Icon aria-hidden className="size-5" /></span>
            <div>
              <h2 className="font-sans text-base font-semibold">{title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  )
}
