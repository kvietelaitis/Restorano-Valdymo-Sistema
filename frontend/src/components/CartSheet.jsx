import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Minus, Plus, QrCode, ShoppingBag, ShoppingBasket, Trash2, UtensilsCrossed } from 'lucide-react'
import { useLocationContext } from '../lib/location'
import { Orders } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useCart } from '../lib/cart'
import { formatPrice, statusLabel } from '../lib/utils'
import { Dialog } from './ui/dialog'
import { Button, buttonClass } from './ui/button'
import { Field, Input, RadioCards, Textarea } from './ui/form'
import { Alert, EmptyState, Spinner } from './ui/misc'
import { Badge, statusTone } from './ui/badge'

export function CartSheet() {
  const { cart, count, total, open, setOpen, setQuantity, clear } = useCart()
  const { user, isClient } = useAuth()
  const [type, setType] = useState('table')
  const [table, setTable] = useState('')
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [placed, setPlaced] = useState(null)
  const { qr } = useLocationContext()
  const atTable = qr && qr.restaurantId === cart.restaurantId ? qr : null

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setErrors({}); setError('')
    try {
      const order = await Orders.create(cart.restaurantId, {
        tableNumber: atTable ? null : type === 'table' ? Number(table) : null,
        qrToken: atTable?.token ?? null,
        customerName: (name || user?.name || '').trim() || null,
        note: note.trim() || null,
        items: cart.lines.map((l) => ({ menuItemId: l.item.id, quantity: l.quantity })),
      })
      setPlaced({ order, restaurantName: cart.restaurantName })
      clear(); setNote(''); setTable('')
      setOpen(false)
    } catch (err) {
      setErrors(err.fieldErrors ?? {})
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Dialog
        side
        open={open}
        onClose={() => setOpen(false)}
        title="Krepšelis"
        description={count ? cart.restaurantName : undefined}
        footer={count > 0 && (
          <Button type="submit" form="checkout" size="lg" className="w-full" disabled={busy}>
            {busy && <Spinner />} Pateikti užsakymą · {formatPrice(total)}
          </Button>
        )}
      >
        {count === 0 ? (
          <EmptyState icon={ShoppingBasket} title="Krepšelis tuščias">
            Pasirinkite vietą ir pridėkite patiekalų iš meniu.
          </EmptyState>
        ) : (
          <form id="checkout" onSubmit={submit} className="grid gap-6">
            <ul className="divide-y divide-border">
              {cart.lines.map(({ item, quantity }) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">{formatPrice(item.price)}</p>
                  </div>
                  <div className="flex items-center rounded-md border border-input" role="group" aria-label={`${item.name} kiekis`}>
                    <Button variant="ghost" size="icon-sm" aria-label="Mažinti" onClick={() => setQuantity(item.id, quantity - 1)}>
                      {quantity === 1 ? <Trash2 className="size-3.5" /> : <Minus className="size-3.5" />}
                    </Button>
                    <span className="w-7 text-center text-sm font-medium tabular-nums">{quantity}</span>
                    <Button variant="ghost" size="icon-sm" aria-label="Didinti" onClick={() => setQuantity(item.id, quantity + 1)}>
                      <Plus className="size-3.5" />
                    </Button>
                  </div>
                  <span className="w-20 text-right text-sm font-semibold tabular-nums">{formatPrice(item.price * quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="rule-double" />

            {atTable ? (
              <div className="flex items-center gap-3 rounded-md border border-olive/30 bg-olive-soft px-3 py-2.5 text-sm text-olive">
                <QrCode aria-hidden className="size-5 shrink-0" />
                <span><span className="font-semibold">Staliukas {atTable.tableNumber}</span> – nustatyta pagal QR kodą</span>
              </div>
            ) : <RadioCards
              legend="Kaip valgysite?"
              name="orderType"
              value={type}
              onChange={setType}
              options={[
                { value: 'table', label: 'Vietoje', icon: <UtensilsCrossed aria-hidden className="size-4" /> },
                { value: 'takeaway', label: 'Išsinešimui', icon: <ShoppingBag aria-hidden className="size-4" /> },
              ]}
            />}

            <div className="grid gap-4 sm:grid-cols-2">
              {type === 'table' && !atTable && (
                <Field label="Staliuko nr." required error={errors.tableNumber} hint="Nurodytas ant staliuko">
                  {(p) => <Input {...p} type="number" inputMode="numeric" min={1} max={999} value={table} onChange={(e) => setTable(e.target.value)} />}
                </Field>
              )}
              <Field label="Vardas" error={errors.customerName} className={type === 'table' && !atTable ? '' : 'sm:col-span-2'}
                hint={user ? 'Paimta iš jūsų paskyros' : 'Kad padavėjas žinotų, kam nešti'}>
                {(p) => <Input {...p} type="text" autoComplete="given-name" maxLength={100} placeholder={user?.name ?? 'pvz. Tomas'}
                  value={name} onChange={(e) => setName(e.target.value)} />}
              </Field>
            </div>

            <Field label="Pastaba virtuvei" error={errors.note} hint="Alergijos, pageidavimai (iki 500 simbolių)">
              {(p) => <Textarea {...p} maxLength={500} placeholder="pvz. be svogūnų, alergija riešutams" value={note} onChange={(e) => setNote(e.target.value)} />}
            </Field>

            {(error || errors.qrToken) && <Alert>{errors.qrToken ?? error}</Alert>}
            {!isClient && (
              <p className="text-xs text-muted-foreground">
                <Link to="/prisijungti" onClick={() => setOpen(false)} className="font-medium text-primary underline-offset-4 hover:underline">Prisijunkite</Link>,
                {' '}jei norite matyti užsakymo būseną ir istoriją.
              </p>
            )}
          </form>
        )}
      </Dialog>

      <OrderPlacedDialog placed={placed} onClose={() => setPlaced(null)} canTrack={isClient} />
    </>
  )
}

function OrderPlacedDialog({ placed, onClose, canTrack }) {
  const o = placed?.order
  return (
    <Dialog
      open={!!placed}
      onClose={onClose}
      title="Užsakymas pateiktas!"
      description={placed && `${placed.restaurantName} · užsakymo nr. ${o.id}`}
      footer={
        <>
          {canTrack && <Link to="/mano-uzsakymai" onClick={onClose} className={buttonClass({ variant: 'outline' })}>Sekti užsakymą</Link>}
          <Button onClick={onClose}>Gerai</Button>
        </>
      }
    >
      {o && (
        <div className="grid gap-4">
          <div className="flex items-center gap-3 rounded-md bg-olive-soft p-3 text-olive">
            <CheckCircle2 aria-hidden className="size-6 shrink-0" />
            <p className="text-sm">
              Užsakymą gavome. Kai virtuvė jį patvirtins, pradėsime gaminti.
              {o.tableNumber ? ` Patiekalus atnešime prie ${o.tableNumber} staliuko.` : ' Užsakymą atsiimkite prie baro.'}
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-y-1 text-sm">
            <dt className="text-muted-foreground">Būsena</dt>
            <dd className="text-right"><Badge tone={statusTone(o.status)}>{statusLabel(o.status)}</Badge></dd>
            {o.note && <><dt className="text-muted-foreground">Pastaba</dt><dd className="text-right">{o.note}</dd></>}
          </dl>
          <ul className="divide-y divide-border rounded-md border border-border text-sm">
            {o.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-2 px-3 py-2">
                <span>{i.quantity} × {i.name}</span>
                <span className="tabular-nums">{formatPrice(i.lineTotal)}</span>
              </li>
            ))}
            <li className="flex justify-between bg-muted/60 px-3 py-2 font-semibold">
              <span>Iš viso</span><span className="tabular-nums">{formatPrice(o.total)}</span>
            </li>
          </ul>
        </div>
      )}
    </Dialog>
  )
}
