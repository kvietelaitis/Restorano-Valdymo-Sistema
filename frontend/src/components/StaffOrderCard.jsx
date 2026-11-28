import { Globe, QrCode, ShoppingBag, Trash2, UserRound, UtensilsCrossed } from 'lucide-react'
import { orderUpdateBody, Orders } from '../lib/api'
import { useToast } from '../lib/toast'
import { cn, formatDateTime, formatPrice, SOURCES, STATUSES, statusLabel } from '../lib/utils'
import { Badge, statusTone } from './ui/badge'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { Select } from './ui/form'

const SOURCE_ICON = { QR: QrCode, STAFF: UserRound, ONLINE: Globe }

/** Where the order came from: guest's QR scan, a waiter, or the website. */
export function SourceBadge({ order, className }) {
  const Icon = SOURCE_ICON[order.source] ?? Globe
  const tone = order.source === 'QR' ? 'olive' : order.source === 'STAFF' ? 'primary' : 'neutral'
  const label = order.source === 'STAFF' && order.createdByName ? `Padavėjas: ${order.createdByName}` : SOURCES[order.source]?.label
  return (
    <Badge tone={tone} className={className}>
      <Icon aria-hidden className="size-3" /> {label}
    </Badge>
  )
}

export function StaffOrderCard({ order: o, onChanged, onDelete, showTable = true }) {
  const toast = useToast()
  const closed = o.status === 'SERVED' || o.status === 'CANCELLED'

  const changeStatus = async (next) => {
    try {
      const updated = await Orders.update(o.restaurantId, o.id, orderUpdateBody(o, { status: next }))
      onChanged?.(updated)
      toast(`Užsakymas nr. ${o.id}: ${statusLabel(next).toLowerCase()}`)
    } catch (err) {
      toast(err.fieldErrors?.status ?? err.message, 'error')
    }
  }

  return (
    <Card className={cn('flex animate-fade-in flex-col gap-3 p-4', o.status === 'READY' && 'border-foreground/40')}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-serif text-lg font-semibold">Nr. {o.id}</p>
          <p className="text-xs text-muted-foreground">{formatDateTime(o.createdAt)}</p>
        </div>
        <Badge tone={statusTone(o.status)}>{statusLabel(o.status)}</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
        <SourceBadge order={o} />
        {showTable && (
          <span className="flex items-center gap-1">
            {o.tableNumber
              ? <><UtensilsCrossed aria-hidden className="size-3.5 text-primary" />Staliukas {o.tableNumber}</>
              : <><ShoppingBag aria-hidden className="size-3.5 text-primary" />Išsinešimui</>}
          </span>
        )}
        {o.customerName && <span className="text-muted-foreground">{o.customerName}{o.customerId ? ' (klientas)' : ''}</span>}
      </div>
      <ul className="grid gap-0.5 text-sm">
        {o.items.map((i) => <li key={i.id}>{i.quantity} × {i.name}</li>)}
      </ul>
      {o.note && <p className="rounded-md bg-primary-soft px-2.5 py-1.5 text-sm text-primary">{o.note}</p>}
      <div className="mt-auto flex items-end gap-2 border-t border-dashed border-input pt-3">
        <div className="flex-1">
          <label htmlFor={`st-${o.id}`} className="mb-1 block text-xs text-muted-foreground">Būsena</label>
          <Select id={`st-${o.id}`} value={o.status} disabled={closed} onChange={(e) => changeStatus(e.target.value)} className="h-9">
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </Select>
        </div>
        <span className="pb-2 font-semibold tabular-nums">{formatPrice(o.total)}</span>
        {onDelete && (
          <Button variant="ghost" size="icon" aria-label={`Ištrinti užsakymą ${o.id}`} onClick={() => onDelete(o)} className="text-muted-foreground hover:text-danger">
            <Trash2 className="size-4" />
          </Button>
        )}
      </div>
    </Card>
  )
}
