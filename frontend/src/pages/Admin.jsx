import { useEffect, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { ClipboardList, LayoutGrid, Pencil, Plus, Soup, Store, Trash2 } from 'lucide-react'
import { StaffOrderCard } from '../components/StaffOrderCard'
import { TablesPanel } from './staff/TablesPanel'
import { useLocationContext } from '../lib/location'
import { MenuItems, Orders, Restaurants } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useAsync } from '../lib/useAsync'
import { useToast } from '../lib/toast'
import { CATEGORIES, categoryLabel, cn, formatPrice, STATUSES } from '../lib/utils'
import { Page, PageHeader } from '../components/Layout'
import { DishArt } from '../components/DishArt'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { ConfirmDialog, Dialog } from '../components/ui/dialog'
import { Checkbox, Field, Input, Select, Textarea } from '../components/ui/form'
import { Alert, EmptyState, Loading, Spinner } from '../components/ui/misc'

const TABS = [
  { id: 'tables', label: 'Staliukai', icon: LayoutGrid, staff: true },
  { id: 'orders', label: 'Užsakymai', icon: ClipboardList, staff: true },
  { id: 'menu', label: 'Meniu', icon: Soup },
  { id: 'location', label: 'Vietos informacija', icon: Store },
]

export function Admin() {
  const { user, isAdmin, isStaff } = useAuth()
  const [params, setParams] = useSearchParams()
  const { data: restaurants, error, reload } = useAsync(() => Restaurants.list())
  const { selectedId, selectLocation, reloadLocations } = useLocationContext()
  const [creating, setCreating] = useState(false)
  const toast = useToast()

  const tabs = TABS.filter((t) => isAdmin || t.staff)
  const tab = tabs.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'tables'
  // Waiters always work with their own restaurant; admins choose (defaults to the visitor's selected location)
  const rid = isAdmin
    ? Number(params.get('vieta')) || (restaurants?.some((r) => r.id === selectedId) ? selectedId : restaurants?.[0]?.id)
    : user?.restaurantId
  const restaurant = restaurants?.find((r) => r.id === rid)
  // Keep the header's location chip in sync with the restaurant being managed
  useEffect(() => { if (rid && rid !== selectedId) selectLocation(rid) }, [rid]) // eslint-disable-line react-hooks/exhaustive-deps
  const setParam = (k, v) => setParams((p) => { p.set(k, v); return p }, { replace: true })

  if (!user) return <Navigate to="/prisijungti" state={{ from: '/admin' }} replace />
  if (!isStaff) return <Navigate to="/" replace />

  return (
    <Page>
      <PageHeader eyebrow={isAdmin ? 'Administravimas' : `Padavėjas · ${user.name}`} title={restaurant?.name ?? 'Valdymo skydas'}
        actions={isAdmin && (
          <>
            <div className="w-64 max-w-full">
              <label htmlFor="loc" className="sr-only">Vieta</label>
              <Select id="loc" value={rid ?? ''} onChange={(e) => setParam('vieta', e.target.value)}>
                {restaurants?.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </Select>
            </div>
            <Button variant="outline" onClick={() => setCreating(true)}><Plus className="size-4" /> Nauja vieta</Button>
          </>
        )}>
        {isAdmin ? 'Staliukai, užsakymai, meniu ir vietos informacija.' : 'Jūsų restorano staliukai ir užsakymai. Atsinaujina automatiškai.'}
      </PageHeader>

      {error && <Alert>{error.message}</Alert>}

      <div role="tablist" aria-label="Skiltys" className="mb-6 flex gap-1 overflow-x-auto border-b border-border [scrollbar-width:none]">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setParam('tab', id)}
            className={cn('-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer',
              tab === id ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}>
            <Icon aria-hidden className="size-4" /> {label}
          </button>
        ))}
      </div>

      {!restaurant ? <Loading /> : (
        <div role="tabpanel" key={`${tab}-${rid}`} className="animate-fade-in">
          {tab === 'tables' && <TablesPanel restaurant={restaurant} />}
          {tab === 'orders' && <OrdersPanel restaurant={restaurant} />}
          {tab === 'menu' && <MenuPanel restaurant={restaurant} />}
          {tab === 'location' && (
            <LocationPanel restaurant={restaurant} onSaved={() => { reload(); reloadLocations() }}
              onDeleted={() => { setParams({}, { replace: true }); reload(); reloadLocations() }} />
          )}
        </div>
      )}

      <Dialog open={creating} onClose={() => setCreating(false)} title="Nauja vieta" description="Pridėkite naują tinklo restoraną" size="lg"
        footer={<><Button variant="outline" onClick={() => setCreating(false)}>Atšaukti</Button><Button type="submit" form="new-location">Sukurti</Button></>}>
        {creating && (
          <RestaurantForm id="new-location" onSubmit={async (body) => {
            const r = await Restaurants.create(body)
            toast(`Vieta „${r.name}“ sukurta`)
            setCreating(false)
            await reload()
            reloadLocations()
            setParams({ vieta: r.id, tab: 'location' }, { replace: true })
          }} />
        )}
      </Dialog>
    </Page>
  )
}

/* ---------------- Orders ---------------- */

function OrdersPanel({ restaurant }) {
  const { isAdmin } = useAuth()
  const [status, setStatus] = useState('')
  const { data, loading, error, reload, setData } = useAsync(() => Orders.list(restaurant.id, status || undefined),
    [restaurant.id, status], { pollMs: 10000 })
  const [removing, setRemoving] = useState(null)
  const toast = useToast()

  const remove = async () => {
    try {
      await Orders.remove(restaurant.id, removing.id)
      toast(`Užsakymas nr. ${removing.id} ištrintas`)
      setRemoving(null)
      reload(true)
    } catch (err) { toast(err.message, 'error') }
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filtruoti pagal būseną">
        {[{ value: '', label: 'Visi' }, ...STATUSES].map((s) => (
          <button key={s.value} onClick={() => setStatus(s.value)} aria-pressed={status === s.value}
            className={cn('rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
              status === s.value ? 'border-foreground bg-foreground text-cream' : 'border-input bg-card hover:bg-muted')}>
            {s.label}
          </button>
        ))}
      </div>
      {loading && !data && <Loading />}
      {error && <Alert>{error.message}</Alert>}
      {data?.length === 0 && <EmptyState icon={ClipboardList} title="Užsakymų nėra">Pagal pasirinktą filtrą užsakymų nerasta.</EmptyState>}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[...(data ?? [])].reverse().map((o) => (
          <StaffOrderCard key={o.id} order={o}
            onChanged={(u) => setData(data.map((x) => (x.id === u.id ? u : x)))}
            onDelete={isAdmin ? setRemoving : undefined} />
        ))}
      </div>
      <ConfirmDialog open={!!removing} onClose={() => setRemoving(null)} onConfirm={remove} danger title="Ištrinti užsakymą?" confirmLabel="Ištrinti">
        Užsakymas nr. {removing?.id} bus negrįžtamai ištrintas. Jei užsakymą norite tik nutraukti, geriau pakeiskite jo būseną į „Atšauktas“.
      </ConfirmDialog>
    </>
  )
}

/* ---------------- Menu ---------------- */

function MenuPanel({ restaurant }) {
  const { data, loading, error, reload } = useAsync(() => MenuItems.list(restaurant.id), [restaurant.id])
  const [editing, setEditing] = useState(null) // {} for new, item for edit
  const [removing, setRemoving] = useState(null)
  const toast = useToast()

  const save = async (body) => {
    if (editing.id) await MenuItems.update(restaurant.id, editing.id, body)
    else await MenuItems.create(restaurant.id, body)
    toast(editing.id ? 'Patiekalas atnaujintas' : 'Patiekalas pridėtas')
    setEditing(null)
    reload(true)
  }
  const toggle = async (item) => {
    try {
      await MenuItems.update(restaurant.id, item.id, { ...item, available: !item.available })
      reload(true)
    } catch (err) { toast(err.message, 'error') }
  }
  const remove = async () => {
    try {
      await MenuItems.remove(restaurant.id, removing.id)
      toast(`„${removing.name}“ pašalintas iš meniu`)
      setRemoving(null)
      reload(true)
    } catch (err) { toast(err.message, 'error') }
  }

  return (
    <>
      <div className="mb-5 flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">{data?.length ?? 0} patiekalai</p>
        <Button onClick={() => setEditing({})}><Plus className="size-4" /> Naujas patiekalas</Button>
      </div>
      {loading && <Loading />}
      {error && <Alert>{error.message}</Alert>}
      {data?.length === 0 && <EmptyState icon={Soup} title="Meniu tuščias">Pridėkite pirmąjį patiekalą.</EmptyState>}
      <Card className="divide-y divide-border">
        {data?.map((m) => (
          <div key={m.id} className="grid grid-cols-[3rem_1fr_auto] items-center gap-4 p-3 sm:grid-cols-[3rem_1fr_8rem_6rem_auto]">
            <DishArt category={m.category} muted={!m.available} />
            <div className="min-w-0">
              <p className="truncate font-medium">{m.name}</p>
              <p className="truncate text-xs text-muted-foreground">{categoryLabel(m.category)}<span className="sm:hidden"> · {formatPrice(m.price)}</span></p>
            </div>
            <label className="hidden cursor-pointer items-center gap-2 text-sm sm:flex">
              <input type="checkbox" checked={m.available} onChange={() => toggle(m)} className="size-4 accent-[var(--color-olive)]" />
              {m.available ? 'Prieinamas' : <span className="text-muted-foreground">Neprieinamas</span>}
            </label>
            <span className="hidden text-right font-semibold tabular-nums sm:block">{formatPrice(m.price)}</span>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon-sm" aria-label={`Redaguoti ${m.name}`} onClick={() => setEditing(m)}><Pencil className="size-4" /></Button>
              <Button variant="ghost" size="icon-sm" aria-label={`Pašalinti ${m.name}`} onClick={() => setRemoving(m)} className="hover:text-danger"><Trash2 className="size-4" /></Button>
            </div>
          </div>
        ))}
      </Card>

      <Dialog open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Redaguoti patiekalą' : 'Naujas patiekalas'}
        description={restaurant.name}
        footer={<><Button variant="outline" onClick={() => setEditing(null)}>Atšaukti</Button><Button type="submit" form="menu-item">Išsaugoti</Button></>}>
        {editing && <MenuItemForm id="menu-item" initial={editing} onSubmit={save} />}
      </Dialog>
      <ConfirmDialog open={!!removing} onClose={() => setRemoving(null)} onConfirm={remove} danger title="Pašalinti patiekalą?" confirmLabel="Pašalinti">
        „{removing?.name}“ bus pašalintas iš meniu. Jau pateiktuose užsakymuose jis išliks. Jei patiekalo tiesiog neturite – geriau pažymėkite jį kaip neprieinamą.
      </ConfirmDialog>
    </>
  )
}

function useForm(initial, onSubmit) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const handle = (toBody) => async (e) => {
    e.preventDefault()
    setBusy(true); setErrors({}); setError('')
    try { await onSubmit(toBody(values)) } catch (err) { setErrors(err.fieldErrors ?? {}); setError(err.message) } finally { setBusy(false) }
  }
  return { values, set, errors, error, busy, handle, setValues }
}

function MenuItemForm({ id, initial, onSubmit }) {
  const f = useForm({
    name: initial.name ?? '', description: initial.description ?? '', price: initial.price ?? '',
    category: initial.category ?? 'MAIN', available: initial.available ?? true,
  }, onSubmit)
  return (
    <form id={id} className="grid gap-4" onSubmit={f.handle((v) => ({
      ...v, price: v.price === '' ? null : Number(v.price), description: v.description.trim() || null,
    }))}>
      <Field label="Pavadinimas" required error={f.errors.name}>
        {(p) => <Input {...p} maxLength={100} value={f.values.name} onChange={f.set('name')} />}
      </Field>
      <Field label="Aprašymas" error={f.errors.description}>
        {(p) => <Textarea {...p} maxLength={1000} rows={3} value={f.values.description} onChange={f.set('description')} />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Kaina, €" required error={f.errors.price}>
          {(p) => <Input {...p} type="number" inputMode="decimal" step="0.01" min="0.01" max="9999.99" value={f.values.price} onChange={f.set('price')} />}
        </Field>
        <Field label="Kategorija" required error={f.errors.category}>
          {(p) => (
            <Select {...p} value={f.values.category} onChange={f.set('category')}>
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </Select>
          )}
        </Field>
      </div>
      <Checkbox checked={f.values.available} onChange={f.set('available')} label="Prieinamas"
        description="Nepažymėjus patiekalas rodomas meniu, bet jo užsakyti negalima." />
      {f.error && <Alert>{f.error}</Alert>}
      {f.busy && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Spinner /> Saugoma…</p>}
    </form>
  )
}

/* ---------------- Location ---------------- */

function RestaurantForm({ id, initial = {}, onSubmit }) {
  const f = useForm({
    name: initial.name ?? '', address: initial.address ?? '', phone: initial.phone ?? '',
    email: initial.email ?? '', openingHours: initial.openingHours ?? '', description: initial.description ?? '',
  }, onSubmit)
  useEffect(() => { f.setValues((v) => ({ ...v, ...initial })) }, [initial.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const orNull = (s) => (s ?? '').trim() || null
  return (
    <form id={id} className="grid gap-4 sm:grid-cols-2" onSubmit={f.handle((v) => ({
      name: v.name, address: v.address, phone: orNull(v.phone), email: orNull(v.email),
      openingHours: orNull(v.openingHours), description: orNull(v.description),
    }))}>
      <Field label="Pavadinimas" required error={f.errors.name}>
        {(p) => <Input {...p} maxLength={100} value={f.values.name} onChange={f.set('name')} />}
      </Field>
      <Field label="Adresas" required error={f.errors.address}>
        {(p) => <Input {...p} maxLength={200} autoComplete="street-address" value={f.values.address} onChange={f.set('address')} />}
      </Field>
      <Field label="Telefonas" error={f.errors.phone} hint="pvz. +370 612 34567">
        {(p) => <Input {...p} type="tel" maxLength={30} value={f.values.phone ?? ''} onChange={f.set('phone')} />}
      </Field>
      <Field label="El. paštas" error={f.errors.email}>
        {(p) => <Input {...p} type="email" maxLength={100} value={f.values.email ?? ''} onChange={f.set('email')} />}
      </Field>
      <Field label="Darbo laikas" error={f.errors.openingHours} className="sm:col-span-2" hint="pvz. I–V 11:00–22:00, VI–VII 12:00–23:00">
        {(p) => <Input {...p} maxLength={200} value={f.values.openingHours ?? ''} onChange={f.set('openingHours')} />}
      </Field>
      <Field label="Aprašymas" error={f.errors.description} className="sm:col-span-2">
        {(p) => <Textarea {...p} maxLength={1000} value={f.values.description ?? ''} onChange={f.set('description')} />}
      </Field>
      {f.error && <div className="sm:col-span-2"><Alert>{f.error}</Alert></div>}
      {id === 'location-form' && (
        <div className="sm:col-span-2">
          <Button type="submit" disabled={f.busy}>{f.busy && <Spinner />} Išsaugoti pakeitimus</Button>
        </div>
      )}
    </form>
  )
}

function LocationPanel({ restaurant, onSaved, onDeleted }) {
  const [removing, setRemoving] = useState(false)
  const toast = useToast()
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <Card className="p-5 lg:col-span-8">
        <h2 className="mb-4 text-xl font-semibold">Informacija lankytojams</h2>
        <RestaurantForm id="location-form" initial={restaurant} onSubmit={async (body) => {
          await Restaurants.update(restaurant.id, body)
          toast('Vietos informacija išsaugota')
          onSaved()
        }} />
      </Card>
      <Card className="h-fit border-danger/30 p-5 lg:col-span-4">
        <h2 className="text-xl font-semibold text-danger">Pavojinga zona</h2>
        <p className="mt-2 text-sm text-muted-foreground">Ištrynus vietą, kartu ištrinamas visas jos meniu ir užsakymai.</p>
        <Button variant="danger" className="mt-4" onClick={() => setRemoving(true)}><Trash2 className="size-4" /> Ištrinti vietą</Button>
      </Card>
      <ConfirmDialog open={removing} onClose={() => setRemoving(false)} danger title={`Ištrinti „${restaurant.name}“?`} confirmLabel="Ištrinti negrįžtamai"
        onConfirm={async () => {
          try {
            await Restaurants.remove(restaurant.id)
            toast(`Vieta „${restaurant.name}“ ištrinta`)
            setRemoving(false)
            onDeleted()
          } catch (err) { toast(err.message, 'error') }
        }}>
        Bus ištrintas visas šios vietos meniu ir visi užsakymai. Šio veiksmo atšaukti negalima.
      </ConfirmDialog>
    </div>
  )
}
