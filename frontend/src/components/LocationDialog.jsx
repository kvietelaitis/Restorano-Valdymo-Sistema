import { useNavigate } from 'react-router-dom'
import { Clock, MapPin } from 'lucide-react'
import { useLocationContext } from '../lib/location'
import { cn } from '../lib/utils'
import { Dialog } from './ui/dialog'
import { Loading } from './ui/misc'

/** List of the chain's restaurants to choose from. */
export function LocationList({ onPick, columns }) {
  const { locations, selectedId } = useLocationContext()
  if (!locations) return <Loading />
  return (
    <ul className={cn('grid gap-3', columns && 'md:grid-cols-3 md:gap-5')} role="listbox" aria-label="Restoranai">
      {locations.map((l) => {
        const active = l.id === selectedId
        return (
          <li key={l.id}>
            <button type="button" role="option" aria-selected={active} onClick={() => onPick(l)}
              className={cn('group flex h-full w-full flex-col gap-1 rounded-sm border bg-card p-4 text-left transition-colors cursor-pointer',
                active ? 'border-primary border-l-4' : 'border-border hover:border-foreground/60')}>
              <span className="font-serif text-xl font-bold leading-tight group-hover:underline">{l.name}</span>
              <span className="flex items-start gap-1.5 text-muted-foreground"><MapPin aria-hidden className="mt-1 size-4 shrink-0" />{l.address}</span>
              {l.openingHours && <span className="flex items-start gap-1.5 text-sm text-muted-foreground"><Clock aria-hidden className="mt-0.5 size-4 shrink-0" />{l.openingHours}</span>}
              {columns && <span className="mt-auto pt-3 text-sm font-bold uppercase tracking-wide text-primary">Meniu →</span>}
              {active && !columns && <span className="text-sm font-medium text-primary">Pasirinkta</span>}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export function LocationDialog() {
  const { pickerOpen, closePicker, selectLocation } = useLocationContext()
  const navigate = useNavigate()
  return (
    <Dialog open={pickerOpen} onClose={closePicker} title="Pasirinkite restoraną"
      description="Kiekvienas restoranas turi savo meniu ir kainas.">
      {pickerOpen && (
        <LocationList onPick={(l) => { selectLocation(l.id); closePicker(); navigate(`/vietos/${l.id}`) }} />
      )}
    </Dialog>
  )
}
