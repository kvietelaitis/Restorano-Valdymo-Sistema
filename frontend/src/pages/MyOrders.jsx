import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ClipboardList, MapPin, RefreshCw, UtensilsCrossed } from 'lucide-react'
import { orderUpdateBody, Orders, Restaurants } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useAsync } from '../lib/useAsync'
import { useToast } from '../lib/toast'
import { formatDateTime, formatPrice, statusLabel } from '../lib/utils'
import { Page, PageHeader } from '../components/Layout'
import { OrderProgress } from '../components/OrderProgress'
import { Badge, statusTone } from '../components/ui/badge'
import { Button, buttonClass } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { ConfirmDialog } from '../components/ui/dialog'
import { Alert, EmptyState, Loading } from '../components/ui/misc'

async function loadMyOrders() {
  const restaurants = await Restaurants.list()
  const perRestaurant = await Promise.all(restaurants.map((r) =>
    Orders.list(r.id).then((orders) => orders.map((o) => ({ ...o, restaurantName: r.name })))))
  return perRestaurant.flat().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function MyOrders() {
  const { isClient, user } = useAuth()
  const { data, error, loading, reload } = useAsync(loadMyOrders, [user?.id], { pollMs: 15000 })
  const [cancel, setCancel] = useState(null)
  const [busy, setBusy] = useState(false)
  const toast = useToast()

  if (!user) return <Navigate to="/prisijungti" state={{ from: '/mano-uzsakymai' }} replace />
  if (!isClient) return <Navigate to="/admin" replace />

  const active = data?.filter((o) => !['SERVED', 'CANCELLED'].includes(o.status)) ?? []
  const past = data?.filter((o) => ['SERVED', 'CANCELLED'].includes(o.status)) ?? []

  const doCancel = async () => {
    setBusy(true)
    try {
      await Orders.update(cancel.restaurantId, cancel.id, orderUpdateBody(cancel, { status: 'CANCELLED' }))
      toast(`Užsakymas nr. ${cancel.id} atšauktas`)
      setCancel(null)
      reload(true)
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page>
      <PageHeader eyebrow="Paskyra" title="Mano užsakymai"
        actions={<Button variant="outline" size="sm" onClick={() => reload()}><RefreshCw className="size-4" /> Atnaujinti</Button>}>
        Būsena atsinaujina automatiškai kas 15 sekundžių.
      </PageHeader>

      {loading && !data && <Loading />}
      {error && <Alert>{error.message}</Alert>}
      {data?.length === 0 && (
        <EmptyState icon={ClipboardList} title="Užsakymų dar nėra">
          <p>Pasirinkite vietą ir pateikite pirmąjį užsakymą.</p>
          <Link to="/" className={buttonClass({ className: 'mt-4' })}>Rinktis vietą</Link>
        </EmptyState>
      )}

      {active.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 text-2xl font-semibold">Aktyvūs</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {active.map((o) => <OrderCard key={o.id} order={o} onCancel={() => setCancel(o)} />)}
          </div>
        </section>
      )}
      {past.length > 0 && (
        <section>
          <h2 className="mb-4 text-2xl font-semibold">Istorija</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {past.map((o) => <OrderCard key={o.id} order={o} />)}
          </div>
        </section>
      )}

      <ConfirmDialog open={!!cancel} onClose={() => setCancel(null)} onConfirm={doCancel} busy={busy} danger
        title="Atšaukti užsakymą?" confirmLabel="Atšaukti užsakymą">
        {cancel && <>Užsakymas nr. {cancel.id} ({cancel.restaurantName}, {formatPrice(cancel.total)}) bus atšauktas. Atšaukti galima tik kol virtuvė jo nepatvirtino.</>}
      </ConfirmDialog>
    </Page>
  )
}

function OrderCard({ order: o, onCancel }) {
  return (
    <Card className="grid animate-fade-up gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Užsakymas nr. {o.id}</h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin aria-hidden className="size-3.5" />{o.restaurantName}</span>
            <span>{formatDateTime(o.createdAt)}</span>
          </p>
        </div>
        <Badge key={o.status} tone={statusTone(o.status)} className="animate-fade-in">{statusLabel(o.status)}</Badge>
      </div>
      <OrderProgress status={o.status} />
      <ul className="grid gap-1 text-sm">
        {o.items.map((i) => (
          <li key={i.id} className="flex justify-between gap-2"><span>{i.quantity} × {i.name}</span><span className="tabular-nums text-muted-foreground">{formatPrice(i.lineTotal)}</span></li>
        ))}
      </ul>
      {o.note && <p className="rounded-md bg-muted px-3 py-2 text-sm"><span className="font-medium">Pastaba:</span> {o.note}</p>}
      <div className="flex items-center justify-between border-t border-dashed border-input pt-3">
        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <UtensilsCrossed aria-hidden className="size-3.5" />{o.tableNumber ? `Staliukas ${o.tableNumber}` : 'Išsinešimui'}
        </span>
        <span className="font-semibold tabular-nums">{formatPrice(o.total)}</span>
      </div>
      {o.status === 'PENDING' && onCancel && (
        <Button variant="outline" size="sm" className="justify-self-start text-danger hover:bg-danger-soft" onClick={onCancel}>Atšaukti užsakymą</Button>
      )}
    </Card>
  )
}
