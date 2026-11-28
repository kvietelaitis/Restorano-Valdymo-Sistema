import { useNavigate } from 'react-router-dom'
import { Check, Clock, MapPin } from 'lucide-react'
import { useLocationContext } from '../lib/location'
import { cn } from '../lib/utils'
import { Dialog } from './ui/dialog'
import { Loading } from './ui/misc'

/** "Kurioje vietoje valgysite?" – choose the restaurant of the chain. */
export function LocationList({ onPick }) {
  const { locations, selectedId } = useLocationContext()
  if (!locations) return <Loading />
  return (
    <ul className="grid gap-3" role="listbox" aria-label="Restoranai">
      {locations.map((l) => {
        const active = l.id === selectedId
        return (
          <li key={l.id}>
            <button type="button" role="option" aria-selected={active} onClick={() => onPick(l)}
              className={cn('group flex w-full items-start gap-4 rounded-lg border p-4 text-left transition-[border-color,background-color,box-shadow] duration-150 cursor-pointer',
                active ? 'border-primary bg-primary-soft/60' : 'border-border bg-card hover:border-primary/50 hover:shadow-sm')}>
              <span className={cn('mt-0.5 grid size-9 shrink-0 place-items-center rounded-full transition-colors',
                active ? 'bg-primary text-primary-foreground' : 'bg-muted text-primary group-hover:bg-primary-soft')}>
                {active ? <Check aria-hidden className="size-4" /> : <MapPin aria-hidden className="size-4" />}
              </span>
              <span className="grid gap-1">
                <span className="font-serif text-lg font-semibold leading-tight">{l.name}</span>
                <span className="text-sm text-muted-foreground">{l.address}</span>
                {l.openingHours && <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Clock aria-hidden className="size-3.5" />{l.openingHours}</span>}
              </span>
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
    <Dialog open={pickerOpen} onClose={closePicker} title="Kurioje vietoje valgysite?"
      description="Kiekviena vieta turi savo meniu, kainas ir staliukus.">
      {pickerOpen && (
        <LocationList onPick={(l) => { selectLocation(l.id); closePicker(); navigate(`/vietos/${l.id}`) }} />
      )}
    </Dialog>
  )
}
