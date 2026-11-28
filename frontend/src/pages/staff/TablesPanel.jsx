import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Download, ExternalLink, List, Map as MapIcon, Minus, Move, Pencil, Plus, QrCode, RotateCw, Save, ShoppingBag, Trash2, Users, X } from 'lucide-react'
import { FloorPlan, summarize, withPositions } from './FloorPlan'
import { MenuItems, Orders, Tables } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { useAsync } from '../../lib/useAsync'
import { useToast } from '../../lib/toast'
import { CATEGORIES, cn, formatPrice, isActive } from '../../lib/utils'
import { StaffOrderCard } from '../../components/StaffOrderCard'
import { QrCodeImage, qrPngDataUrl } from '../../components/QrCodeImage'
import { Button } from '../../components/ui/button'
import { ConfirmDialog, Dialog } from '../../components/ui/dialog'
import { Field, Input, Select, Textarea } from '../../components/ui/form'
import { Alert, EmptyState, Loading, Spinner } from '../../components/ui/misc'

const TAKEAWAY = { id: null, number: null, zone: null, seats: 0 }

/** Table state shown on the floor plan, most urgent first. */
function tableState(orders) {
  if (orders.some((o) => o.status === 'READY')) return 'ready'
  if (orders.some((o) => o.status === 'PENDING')) return 'pending'
  if (orders.length) return 'busy'
  return 'free'
}
const STATE = {
  ready: { label: 'Paruošta nešti', tile: 'border-foreground bg-foreground text-cream', dot: 'bg-cream', legend: 'bg-foreground' },
  pending: { label: 'Naujas užsakymas', tile: 'border-primary bg-primary-soft text-foreground', dot: 'bg-primary animate-pulse' },
  busy: { label: 'Užimtas', tile: 'border-olive/40 bg-olive-soft text-foreground', dot: 'bg-olive' },
  free: { label: 'Laisvas', tile: 'border-dashed border-input bg-card text-muted-foreground', dot: 'bg-input' },
}

const VIEW_KEY = 'smukle.tablesView'
const initialView = () => {
  try { const v = localStorage.getItem(VIEW_KEY); if (v) return v } catch { /* ignore */ }
  return window.matchMedia('(min-width: 768px)').matches ? 'plan' : 'list'
}

export function TablesPanel({ restaurant }) {
  const { isAdmin } = useAuth()
  const rid = restaurant.id
  const tables = useAsync(() => Tables.list(rid), [rid])
  const orders = useAsync(() => Orders.list(rid), [rid], { pollMs: 10000 })
  const [openTable, setOpenTable] = useState(null)
  const [editing, setEditing] = useState(null)
  const [view, setViewState] = useState(initialView)
  const [layout, setLayout] = useState(null) // draft positions while the admin rearranges tables
  const [selectedId, setSelectedId] = useState(null)
  const [savingLayout, setSavingLayout] = useState(false)
  const toast = useToast()
  const setView = (v) => { setViewState(v); try { localStorage.setItem(VIEW_KEY, v) } catch { /* ignore */ } }
  useEffect(() => { setLayout(null) }, [rid])

  const activeByTable = useMemo(() => {
    const map = new Map()
    for (const o of orders.data ?? []) {
      if (!isActive(o)) continue
      const key = o.tableId ?? 'takeaway'
      map.set(key, [...(map.get(key) ?? []), o])
    }
    return map
  }, [orders.data])

  const zones = useMemo(() => {
    const z = new Map()
    for (const t of tables.data ?? []) z.set(t.zone ?? 'Kita', [...(z.get(t.zone ?? 'Kita') ?? []), t])
    return [...z.entries()]
  }, [tables.data])

  const placed = useMemo(() => withPositions(tables.data ?? []), [tables.data])
  const planTables = layout ? placed.map((t) => ({ ...t, ...layout[t.id] })) : placed
  const dirty = layout && Object.keys(layout).length > 0

  const startLayout = () => { setView('plan'); setLayout({}); setSelectedId(null) }
  const move = (id, change) => setLayout((l) => ({ ...l, [id]: { ...(l?.[id] ?? {}), ...change, unplaced: false } }))
  const saveLayout = async () => {
    setSavingLayout(true)
    try {
      await Tables.saveLayout(rid, planTables.map((t) => ({ id: t.id, posX: t.posX, posY: t.posY, rotation: t.rotation })))
      toast('Salės išdėstymas išsaugotas')
      setLayout(null); setSelectedId(null)
      await tables.reload(true)
    } catch (err) {
      toast(err.message, 'error')
    } finally { setSavingLayout(false) }
  }
  const selected = planTables.find((t) => t.id === selectedId)

  if (tables.loading || (orders.loading && !orders.data)) return <Loading />
  if (tables.error) return <Alert>{tables.error.message}</Alert>

  const takeaway = activeByTable.get('takeaway') ?? []
  const refresh = () => { orders.reload(true); tables.reload(true) }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Legenda">
          {Object.entries(STATE).map(([k, s]) => (
            <li key={k} className="flex items-center gap-2"><span aria-hidden className={cn('size-2.5 rounded-full', s.legend ?? s.dot)} />{s.label}</li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2">
          {!layout && (
            <div className="flex rounded-md border border-input bg-card p-0.5" role="group" aria-label="Rodinys">
              {[{ v: 'plan', label: 'Planas', icon: MapIcon }, { v: 'list', label: 'Sąrašas', icon: List }].map(({ v, label, icon: Icon }) => (
                <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v}
                  className={cn('flex items-center gap-1.5 rounded px-2.5 py-1 text-sm font-medium transition-colors cursor-pointer',
                    view === v ? 'bg-foreground text-cream' : 'text-muted-foreground hover:text-foreground')}>
                  <Icon aria-hidden className="size-4" /> {label}
                </button>
              ))}
            </div>
          )}
          {isAdmin && !layout && tables.data.length > 0 && (
            <Button variant="outline" onClick={startLayout}><Move className="size-4" /> Keisti išdėstymą</Button>
          )}
          {isAdmin && !layout && <Button onClick={() => setEditing({})}><Plus className="size-4" /> Naujas staliukas</Button>}
        </div>
      </div>

      {layout && (
        <div className="sticky top-16 z-30 mb-4 flex animate-fade-up flex-wrap items-center gap-3 rounded-lg border border-primary/30 bg-card/95 px-4 py-3 shadow-sm backdrop-blur">
          <Move aria-hidden className="size-5 text-primary" />
          <p className="flex-1 text-sm">
            <span className="font-semibold">Išdėstymo redagavimas.</span>{' '}
            <span className="text-muted-foreground">Tempkite staliukus (arba pažymėkite ir naudokite rodykles). Raudonas kraštas – staliukai persidengia.</span>
          </p>
          {selected?.shape === 'RECT' && (
            <Button variant="outline" size="sm" onClick={() => move(selected.id, { rotation: selected.rotation === 90 ? 0 : 90 })}>
              <RotateCw className="size-4" /> Pasukti {selected.number}
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => { setLayout(null); setSelectedId(null) }}><X className="size-4" /> Atšaukti</Button>
          <Button size="sm" onClick={saveLayout} disabled={savingLayout || !dirty}>{savingLayout ? <Spinner /> : <Save className="size-4" />} Išsaugoti</Button>
        </div>
      )}

      {view === 'plan' && tables.data.length > 0 && (
        <div className="mb-8 animate-fade-in">
          <FloorPlan
            tables={planTables}
            stateOf={(t) => tableState(activeByTable.get(t.id) ?? [])}
            summaryOf={(t) => summarize(activeByTable.get(t.id) ?? [])}
            onOpen={setOpenTable}
            editing={!!layout}
            onMove={move}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </div>
      )}

      {tables.data.length === 0 && (
        <EmptyState icon={Users} title="Staliukų dar nėra">
          {isAdmin ? 'Pridėkite staliukus – kiekvienas gaus savo QR kodą.' : 'Administratorius dar nepridėjo staliukų.'}
        </EmptyState>
      )}

      <div className="grid gap-8">
        {view === 'list' && zones.map(([zone, list]) => (
          <section key={zone} aria-labelledby={`zone-${zone}`}>
            <div className="mb-3 flex items-center gap-4">
              <h2 id={`zone-${zone}`} className="text-xl font-semibold">{zone}</h2>
              <div className="rule-double flex-1" />
            </div>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {list.map((t) => (
                <li key={t.id}><TableTile table={t} orders={activeByTable.get(t.id) ?? []} onOpen={() => setOpenTable(t)} /></li>
              ))}
            </ul>
          </section>
        ))}

        <section aria-labelledby="zone-takeaway">
          <div className="mb-3 flex items-center gap-4">
            <h2 id="zone-takeaway" className="text-xl font-semibold">Be staliuko</h2>
            <div className="rule-double flex-1" />
          </div>
          <ul className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5', layout && 'pointer-events-none opacity-50')}>
            <li><TableTile table={TAKEAWAY} orders={takeaway} onOpen={() => setOpenTable(TAKEAWAY)} /></li>
          </ul>
        </section>
      </div>

      <TableDialog
        restaurant={restaurant}
        table={openTable}
        onClose={() => setOpenTable(null)}
        onChanged={refresh}
        onEdit={(t) => { setOpenTable(null); setEditing(t) }}
        allOrders={orders.data ?? []}
      />
      <TableFormDialog restaurant={restaurant} table={editing} onClose={() => setEditing(null)} onSaved={refresh}
        zones={zones.map(([z]) => z)} />
    </>
  )
}

function TableTile({ table: t, orders, onOpen }) {
  const state = tableState(orders)
  const s = STATE[state]
  const total = orders.reduce((n, o) => n + Number(o.total), 0)
  const qr = orders.filter((o) => o.source === 'QR').length
  const staff = orders.filter((o) => o.source === 'STAFF').length
  const takeaway = t.id === null
  return (
    <button type="button" onClick={onOpen}
      aria-label={takeaway ? `Išsinešimui, ${orders.length} aktyvūs užsakymai` : `Staliukas ${t.number}, ${s.label}, ${orders.length} aktyvūs užsakymai`}
      className={cn('flex aspect-[4/3] w-full flex-col justify-between rounded-lg border-2 p-3 text-left transition-[transform,box-shadow,background-color] duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer', s.tile)}>
      <span className="flex items-start justify-between">
        {takeaway
          ? <span className="flex items-center gap-1.5 font-serif text-lg font-semibold"><ShoppingBag aria-hidden className="size-5" /> Išsinešimui</span>
          : <span className="font-serif text-3xl font-semibold leading-none">{t.number}</span>}
        <span aria-hidden className={cn('mt-1 size-2.5 rounded-full', s.dot)} />
      </span>
      <span className="grid gap-0.5 text-xs">
        {!takeaway && <span className="flex items-center gap-1 opacity-80"><Users aria-hidden className="size-3.5" /> {t.seats} vietos</span>}
        {orders.length > 0 ? (
          <>
            <span className="text-sm font-semibold">{orders.length} užs. · {formatPrice(total)}</span>
            <span className="flex gap-2 opacity-80">
              {qr > 0 && <span className="flex items-center gap-0.5"><QrCode aria-hidden className="size-3" />{qr} QR</span>}
              {staff > 0 && <span className="flex items-center gap-0.5"><Users aria-hidden className="size-3" />{staff} padav.</span>}
            </span>
          </>
        ) : <span>{s.label}</span>}
      </span>
    </button>
  )
}

/* ---------- Table detail: orders, add order, QR code ---------- */

function TableDialog({ restaurant, table, onClose, onChanged, onEdit, allOrders }) {
  const open = table !== null
  const takeaway = table?.id === null
  const { isAdmin } = useAuth()
  const [view, setView] = useState('orders') // orders | add
  const [removing, setRemoving] = useState(false)
  const [deletingOrder, setDeletingOrder] = useState(null)
  const toast = useToast()
  const history = useAsync(
    () => (table && !takeaway ? Tables.orders(restaurant.id, table.id) : Promise.resolve(allOrders.filter((o) => o.tableId === null))),
    [table?.id, open, allOrders])

  const close = () => { setView('orders'); onClose() }
  const orders = history.data ?? []
  const active = orders.filter(isActive)
  const past = orders.filter((o) => !isActive(o)).slice(0, 5)
  const title = takeaway ? 'Išsinešimui ir internetu' : `Staliukas ${table?.number ?? ''}`
  const qrUrl = table && !takeaway ? `${window.location.origin}/qr/${table.qrToken}` : ''

  const deleteOrder = async () => {
    try {
      await Orders.remove(restaurant.id, deletingOrder.id)
      toast(`Užsakymas nr. ${deletingOrder.id} ištrintas`)
      setDeletingOrder(null); history.reload(true); onChanged()
    } catch (err) { toast(err.message, 'error') }
  }

  return (
    <>
      <Dialog open={open} onClose={close} size="lg" title={view === 'add' ? `Naujas užsakymas · ${title}` : title}
        description={takeaway ? 'Užsakymai be staliuko' : table && [table.zone, `${table.seats} vietos`].filter(Boolean).join(' · ')}>
        {open && view === 'add' && (
          <StaffOrderForm restaurant={restaurant} table={table} onCancel={() => setView('orders')}
            onCreated={() => { setView('orders'); history.reload(true); onChanged() }} />
        )}
        {open && view === 'orders' && (
          <div className="grid gap-6 md:grid-cols-[1fr_12rem]">
            <div className="grid content-start gap-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-semibold">Aktyvūs užsakymai</h3>
                <Button size="sm" onClick={() => setView('add')}><Plus className="size-4" /> Pridėti užsakymą</Button>
              </div>
              {history.loading && !history.data && <Loading />}
              {history.data && active.length === 0 && <p className="rounded-md border border-dashed border-input px-4 py-6 text-center text-sm text-muted-foreground">Aktyvių užsakymų nėra.</p>}
              {active.map((o) => (
                <StaffOrderCard key={o.id} order={o} showTable={takeaway}
                  onChanged={() => { history.reload(true); onChanged() }}
                  onDelete={isAdmin ? setDeletingOrder : undefined} />
              ))}
              {past.length > 0 && (
                <details className="group rounded-md border border-border">
                  <summary className="cursor-pointer select-none px-3 py-2 text-sm font-medium text-muted-foreground">Ankstesni užsakymai ({past.length})</summary>
                  <ul className="divide-y divide-border border-t border-border text-sm">
                    {past.map((o) => (
                      <li key={o.id} className="flex justify-between gap-3 px-3 py-2">
                        <span>Nr. {o.id} · {o.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}</span>
                        <span className="shrink-0 tabular-nums text-muted-foreground">{formatPrice(o.total)}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>

            {!takeaway && (
              <aside className="grid content-start gap-3 md:border-l md:border-border md:pl-6">
                <h3 className="flex items-center gap-1.5 text-lg font-semibold"><QrCode aria-hidden className="size-4 text-primary" /> QR kodas</h3>
                <QrCodeImage value={qrUrl} label={`Staliuko ${table.number} QR kodas`} className="w-full max-w-48 overflow-hidden rounded-md border border-border [&>svg]:h-auto [&>svg]:w-full" />
                <p className="text-xs text-muted-foreground">Svečias nuskenuoja – atsidaro meniu, užsakymas priskiriamas šiam staliukui.</p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={async () => {
                    const a = document.createElement('a')
                    a.href = await qrPngDataUrl(qrUrl)
                    a.download = `${restaurant.name}-staliukas-${table.number}-qr.png`
                    a.click()
                  }}><Download className="size-4" /> PNG</Button>
                  <a href={qrUrl} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-primary hover:bg-muted">
                    <ExternalLink className="size-4" /> Atidaryti
                  </a>
                </div>
                {isAdmin && (
                  <div className="mt-2 flex flex-wrap gap-2 border-t border-border pt-3">
                    <Button variant="ghost" size="sm" onClick={() => onEdit(table)}><Pencil className="size-4" /> Redaguoti</Button>
                    <Button variant="ghost" size="sm" className="text-danger hover:bg-danger-soft" onClick={() => setRemoving(true)}><Trash2 className="size-4" /> Ištrinti</Button>
                  </div>
                )}
              </aside>
            )}
          </div>
        )}
      </Dialog>

      <ConfirmDialog open={removing} onClose={() => setRemoving(false)} danger title={`Ištrinti ${table?.number} staliuką?`} confirmLabel="Ištrinti"
        onConfirm={async () => {
          try {
            await Tables.remove(restaurant.id, table.id)
            toast(`Staliukas ${table.number} ištrintas`)
            setRemoving(false); close(); onChanged()
          } catch (err) { toast(err.message, 'error') }
        }}>
        Jo QR kodas nustos veikti. Jau pateikti užsakymai išliks su staliuko numeriu.
      </ConfirmDialog>
      <ConfirmDialog open={!!deletingOrder} onClose={() => setDeletingOrder(null)} onConfirm={deleteOrder} danger title="Ištrinti užsakymą?" confirmLabel="Ištrinti">
        Užsakymas nr. {deletingOrder?.id} bus negrįžtamai ištrintas. Jei norite jį tik nutraukti – pakeiskite būseną į „Atšauktas“.
      </ConfirmDialog>
    </>
  )
}

/** Waiter enters an order for the table (source = STAFF). */
function StaffOrderForm({ restaurant, table, onCancel, onCreated }) {
  const menu = useAsync(() => MenuItems.list(restaurant.id), [restaurant.id])
  const [qty, setQty] = useState({})
  const [note, setNote] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const toast = useToast()

  const items = (menu.data ?? []).filter((m) => m.available)
  const lines = items.filter((m) => qty[m.id] > 0)
  const total = lines.reduce((n, m) => n + m.price * qty[m.id], 0)
  const set = (id, q) => setQty((s) => ({ ...s, [id]: Math.max(0, Math.min(50, q)) }))

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const o = await Orders.create(restaurant.id, {
        tableNumber: table.number,
        customerName: name.trim() || null,
        note: note.trim() || null,
        items: lines.map((m) => ({ menuItemId: m.id, quantity: qty[m.id] })),
      })
      toast(`Užsakymas nr. ${o.id} pateiktas virtuvei`)
      onCreated()
    } catch (err) {
      setError(err.message)
    } finally { setBusy(false) }
  }

  if (menu.loading) return <Loading />
  return (
    <form onSubmit={submit} className="grid gap-5">
      <div className="grid gap-5">
        {CATEGORIES.map((c) => {
          const list = items.filter((m) => m.category === c.value)
          if (!list.length) return null
          return (
            <fieldset key={c.value}>
              <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{c.label}</legend>
              <ul className="divide-y divide-border rounded-md border border-border">
                {list.map((m) => (
                  <li key={m.id} className={cn('flex items-center gap-3 px-3 py-2 transition-colors', qty[m.id] > 0 && 'bg-primary-soft/50')}>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{m.name}</span>
                    <span className="text-sm tabular-nums text-muted-foreground">{formatPrice(m.price)}</span>
                    <span className="flex items-center rounded-md border border-input bg-card" role="group" aria-label={`${m.name} kiekis`}>
                      <Button variant="ghost" size="icon-sm" aria-label="Mažinti" onClick={() => set(m.id, (qty[m.id] ?? 0) - 1)} disabled={!qty[m.id]}><Minus className="size-3.5" /></Button>
                      <span className="w-6 text-center text-sm font-medium tabular-nums">{qty[m.id] ?? 0}</span>
                      <Button variant="ghost" size="icon-sm" aria-label="Didinti" onClick={() => set(m.id, (qty[m.id] ?? 0) + 1)}><Plus className="size-3.5" /></Button>
                    </span>
                  </li>
                ))}
              </ul>
            </fieldset>
          )
        })}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Svečio vardas" hint="Nebūtina">
          {(p) => <Input {...p} maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />}
        </Field>
        <Field label="Pastaba virtuvei" className="sm:col-span-2">
          {(p) => <Textarea {...p} rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="pvz. be svogūnų" />}
        </Field>
      </div>
      {error && <Alert>{error}</Alert>}
      <div className="sticky -bottom-4 -mx-5 -mb-4 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-5 py-3">
        <Button variant="ghost" onClick={onCancel}><ArrowLeft className="size-4" /> Atgal</Button>
        <Button type="submit" disabled={busy || lines.length === 0}>
          {busy && <Spinner />} Pateikti virtuvei · {formatPrice(total)}
        </Button>
      </div>
    </form>
  )
}

/* ---------- Admin: create / edit table ---------- */

function TableFormDialog({ restaurant, table, onClose, onSaved, zones }) {
  const editing = table?.id
  return (
    <Dialog open={!!table} onClose={onClose} title={editing ? `Redaguoti ${table.number} staliuką` : 'Naujas staliukas'} description={restaurant.name} size="sm"
      footer={<><Button variant="outline" onClick={onClose}>Atšaukti</Button><Button type="submit" form="table-form">Išsaugoti</Button></>}>
      {table && <TableForm restaurant={restaurant} table={table} zones={zones} onSaved={() => { onClose(); onSaved() }} />}
    </Dialog>
  )
}

function TableForm({ restaurant, table, zones, onSaved }) {
  const [v, setV] = useState({
    number: table.number ?? '', seats: table.seats ?? 4, zone: table.zone ?? '',
    shape: table.shape ?? '', rotation: table.rotation ?? 0,
  })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const toast = useToast()
  const submit = async (e) => {
    e.preventDefault()
    setErrors({}); setError('')
    const body = {
      number: v.number === '' ? null : Number(v.number), seats: Number(v.seats), zone: v.zone.trim() || null,
      shape: v.shape || null, rotation: v.shape === 'RECT' ? Number(v.rotation) : 0,
      // keep the table where it is on the floor plan
      posX: table.posX ?? null, posY: table.posY ?? null,
    }
    try {
      if (table.id) await Tables.update(restaurant.id, table.id, body)
      else await Tables.create(restaurant.id, body)
      toast(table.id ? 'Staliukas atnaujintas' : `Staliukas ${body.number} pridėtas`)
      onSaved()
    } catch (err) {
      setErrors(err.fieldErrors ?? {})
      setError(err.status === 409 ? 'Staliukas tokiu numeriu jau yra.' : err.message)
    }
  }
  return (
    <form id="table-form" onSubmit={submit} className="grid gap-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Numeris" required error={errors.number}>
          {(p) => <Input {...p} type="number" min={1} max={999} value={v.number} onChange={(e) => setV({ ...v, number: e.target.value })} />}
        </Field>
        <Field label="Vietų skaičius" required error={errors.seats}>
          {(p) => <Input {...p} type="number" min={1} max={30} value={v.seats} onChange={(e) => setV({ ...v, seats: e.target.value })} />}
        </Field>
      </div>
      <Field label="Zona" error={errors.zone} hint="pvz. Salė, Terasa">
        {(p) => (
          <>
            <Input {...p} list="zones" maxLength={50} value={v.zone} onChange={(e) => setV({ ...v, zone: e.target.value })} />
            <datalist id="zones">{zones.filter((z) => z !== 'Kita').map((z) => <option key={z} value={z} />)}</datalist>
          </>
        )}
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Forma" error={errors.shape} hint="Kaip rodoma salės plane">
          {(p) => (
            <Select {...p} value={v.shape} onChange={(e) => setV({ ...v, shape: e.target.value })}>
              <option value="">Pagal vietų skaičių</option>
              <option value="SQUARE">Kvadratinis</option>
              <option value="ROUND">Apvalus</option>
              <option value="RECT">Stačiakampis</option>
            </Select>
          )}
        </Field>
        <Field label="Kryptis" error={errors.rotation}>
          {(p) => (
            <Select {...p} value={v.rotation} disabled={v.shape !== 'RECT'} onChange={(e) => setV({ ...v, rotation: e.target.value })}>
              <option value={0}>Horizontaliai</option>
              <option value={90}>Vertikaliai</option>
            </Select>
          )}
        </Field>
      </div>
      {!table.id && <p className="text-xs text-muted-foreground">Naujas staliukas atsiras plano apačioje – vėliau jį nutempkite į vietą.</p>}
      {error && <Alert>{error}</Alert>}
    </form>
  )
}
