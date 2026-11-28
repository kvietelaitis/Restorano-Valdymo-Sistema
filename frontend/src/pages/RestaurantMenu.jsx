import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronRight, Clock, Mail, MapPin, Minus, Phone, Plus, QrCode, ShoppingBasket } from 'lucide-react'
import { useLocationContext } from '../lib/location'
import { MenuItems, Restaurants } from '../lib/api'
import { useAsync } from '../lib/useAsync'
import { useCart } from '../lib/cart'
import { useToast } from '../lib/toast'
import { CATEGORIES, categoryLabel, cn, formatPrice } from '../lib/utils'
import { Page } from '../components/Layout'
import { DishArt } from '../components/DishArt'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'
import { Card } from '../components/ui/card'
import { ConfirmDialog, Dialog } from '../components/ui/dialog'
import { Alert, EmptyState, Loading } from '../components/ui/misc'
import { NotFound } from './NotFound'

export function RestaurantMenu() {
  const { id } = useParams()
  const { data, error, loading } = useAsync(
    () => Promise.all([Restaurants.get(id), MenuItems.list(id)]).then(([restaurant, items]) => ({ restaurant, items })), [id])
  const [category, setCategory] = useState('ALL')
  const [selected, setSelected] = useState(null)
  const [pending, setPending] = useState(null) // add waiting for "replace cart?" confirmation
  const cart = useCart()
  const toast = useToast()
  const { selectedId, selectLocation, qr, setQr, openPicker } = useLocationContext()
  const restaurantId = Number(id)
  useEffect(() => { if (selectedId !== restaurantId) selectLocation(restaurantId) }, [restaurantId]) // eslint-disable-line react-hooks/exhaustive-deps
  const atTable = qr?.restaurantId === restaurantId ? qr : null

  const groups = useMemo(() => {
    const items = data?.items ?? []
    return CATEGORIES
      .map((c) => ({ ...c, items: items.filter((i) => i.category === c.value) }))
      .filter((g) => g.items.length > 0)
  }, [data])

  if (loading) return <Loading />
  if (error?.status === 404) return <NotFound />
  if (error) return <Page><Alert>{error.message}</Alert></Page>

  const { restaurant } = data
  const visible = category === 'ALL' ? groups : groups.filter((g) => g.value === category)

  const add = (item, quantity = 1) => {
    if (cart.conflicts(restaurant)) return setPending({ item, quantity })
    cart.add(restaurant, item, quantity)
    toast(`${quantity} × ${item.name} – pridėta į krepšelį`)
  }

  return (
    <Page className="pb-28 lg:pb-10">
      {atTable && (
        <div className="mb-6 flex animate-fade-up flex-wrap items-center gap-3 rounded-lg border border-olive/30 bg-olive-soft px-4 py-3 text-olive">
          <QrCode aria-hidden className="size-5 shrink-0" />
          <p className="flex-1 text-sm">
            <span className="font-semibold">Jūs prie {atTable.tableNumber} staliuko{atTable.zone ? ` (${atTable.zone.toLowerCase()})` : ''}.</span>{' '}
            Užsakymą atnešime tiesiai prie jo.
          </p>
          <button type="button" onClick={() => setQr(null)} className="text-sm font-medium underline-offset-4 hover:underline cursor-pointer">Ne prie šio staliuko?</button>
        </div>
      )}

      <nav aria-label="Kelias" className="mb-6 flex items-center gap-1 text-sm text-muted-foreground">
        <button type="button" onClick={openPicker} className="hover:text-foreground hover:underline underline-offset-4 cursor-pointer">Vietos</button>
        <ChevronRight aria-hidden className="size-4" />
        <span className="text-foreground">{restaurant.name}</span>
      </nav>

      <header className="mb-8 animate-fade-up">
        <h1 className="text-3xl font-semibold sm:text-4xl">{restaurant.name}</h1>
        {restaurant.description && <p className="mt-2 max-w-2xl text-muted-foreground">{restaurant.description}</p>}
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <li className="flex items-center gap-1.5"><MapPin aria-hidden className="size-4 text-primary" />{restaurant.address}</li>
          {restaurant.openingHours && <li className="flex items-center gap-1.5"><Clock aria-hidden className="size-4 text-primary" />{restaurant.openingHours}</li>}
          {restaurant.phone && <li><a href={`tel:${restaurant.phone.replace(/\s/g, '')}`} className="flex items-center gap-1.5 hover:underline underline-offset-4"><Phone aria-hidden className="size-4 text-primary" />{restaurant.phone}</a></li>}
          {restaurant.email && <li><a href={`mailto:${restaurant.email}`} className="flex items-center gap-1.5 hover:underline underline-offset-4"><Mail aria-hidden className="size-4 text-primary" />{restaurant.email}</a></li>}
        </ul>
      </header>

      <div role="tablist" aria-label="Kategorijos" className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ value: 'ALL', label: 'Visi' }, ...groups].map((c) => (
          <button key={c.value} role="tab" aria-selected={category === c.value} onClick={() => setCategory(c.value)}
            className={cn('shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer',
              category === c.value ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-card hover:bg-muted')}>
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="grid gap-10 lg:col-span-8">
          {visible.length === 0 && <EmptyState title="Meniu dar tuščias">Šioje vietoje patiekalų dar nėra.</EmptyState>}
          {visible.map((g) => (
            <section key={g.value} aria-labelledby={`cat-${g.value}`} className="animate-fade-up">
              <div className="mb-4 flex items-center gap-4">
                <h2 id={`cat-${g.value}`} className="text-2xl font-semibold">{g.label}</h2>
                <div className="rule-double flex-1" />
              </div>
              <ul className="grid gap-3">
                {g.items.map((item) => <DishRow key={item.id} item={item} onOpen={() => setSelected(item)} onAdd={() => add(item)} />)}
              </ul>
            </section>
          ))}
        </div>

        <aside className="hidden lg:col-span-4 lg:block">
          <CartSummary restaurant={restaurant} />
        </aside>
      </div>

      <MobileCartBar restaurant={restaurant} />
      <DishDialog item={selected} onClose={() => setSelected(null)} onAdd={(q) => { add(selected, q); setSelected(null) }} />
      <ConfirmDialog
        open={!!pending}
        onClose={() => setPending(null)}
        title="Pradėti naują krepšelį?"
        confirmLabel="Išvalyti ir pridėti"
        onConfirm={() => { cart.clear(); cart.add(restaurant, pending.item, pending.quantity); toast(`${pending.item.name} – pridėta į krepšelį`); setPending(null) }}
      >
        Jūsų krepšelyje yra patiekalų iš vietos „{cart.cart.restaurantName}“. Vienas užsakymas gali būti tik iš vienos vietos.
      </ConfirmDialog>
    </Page>
  )
}

function DishRow({ item, onOpen, onAdd }) {
  const off = !item.available
  return (
    <li className={cn('group grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 rounded-lg border border-transparent p-2 transition-colors sm:grid-cols-[4.5rem_1fr_auto]',
      off ? 'opacity-60' : 'hover:border-border hover:bg-card')}>
      <DishArt category={item.category} muted={off} />
      <button type="button" onClick={onOpen} className="min-w-0 text-left cursor-pointer">
        <span className="flex items-end">
          <span className="font-serif text-lg font-semibold leading-tight">{item.name}</span>
          <span className="leader hidden sm:block" aria-hidden />
          <span className="ml-2 font-semibold tabular-nums text-primary sm:ml-0">{formatPrice(item.price)}</span>
        </span>
        {item.description && <span className="mt-0.5 line-clamp-2 block text-sm text-muted-foreground">{item.description}</span>}
        {off && <Badge className="mt-1">Šiuo metu neturime</Badge>}
      </button>
      <Button variant="outline" size="icon" onClick={onAdd} disabled={off} aria-label={`Pridėti ${item.name}`}
        className="group-hover:border-primary group-hover:text-primary">
        <Plus className="size-4" />
      </Button>
    </li>
  )
}

function DishDialog({ item, onClose, onAdd }) {
  const [qty, setQty] = useState(1)
  const close = () => { setQty(1); onClose() }
  return (
    <Dialog open={!!item} onClose={close} title={item?.name} description={item && categoryLabel(item.category)}
      footer={item && (
        <Button size="lg" className="w-full sm:w-auto" disabled={!item.available} onClick={() => { onAdd(qty); setQty(1) }}>
          <ShoppingBasket className="size-4" /> Į krepšelį · {formatPrice(item.price * qty)}
        </Button>
      )}>
      {item && (
        <div className="grid gap-5 sm:grid-cols-[10rem_1fr]">
          <DishArt category={item.category} muted={!item.available} className="mx-auto w-40 sm:w-full" />
          <div className="grid content-start gap-4">
            <p className="text-muted-foreground">{item.description || 'Aprašymo nėra.'}</p>
            <p className="font-serif text-2xl font-semibold text-primary">{formatPrice(item.price)}</p>
            {item.available ? (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium" id="qty-label">Kiekis</span>
                <div className="flex items-center rounded-md border border-input" role="group" aria-labelledby="qty-label">
                  <Button variant="ghost" size="icon-sm" aria-label="Mažinti" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus className="size-3.5" /></Button>
                  <span className="w-8 text-center font-medium tabular-nums" aria-live="polite">{qty}</span>
                  <Button variant="ghost" size="icon-sm" aria-label="Didinti" onClick={() => setQty((q) => Math.min(50, q + 1))}><Plus className="size-3.5" /></Button>
                </div>
              </div>
            ) : <Badge>Šiuo metu neturime</Badge>}
          </div>
        </div>
      )}
    </Dialog>
  )
}

function CartSummary({ restaurant }) {
  const { cart, count, total, setOpen } = useCart()
  const here = cart.restaurantId === restaurant.id
  return (
    <Card className="sticky top-24 p-5">
      <h2 className="flex items-center gap-2 text-xl font-semibold"><ShoppingBasket aria-hidden className="size-5 text-primary" /> Jūsų užsakymas</h2>
      {count === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Pridėkite patiekalų paspaudę <Plus aria-label="pliuso" className="inline size-3.5" /> šalia jų.</p>
      ) : (
        <>
          {!here && <p className="mt-3 text-sm text-muted-foreground">Krepšelis iš vietos „{cart.restaurantName}“.</p>}
          <ul className="mt-4 grid gap-2 text-sm">
            {cart.lines.map((l) => (
              <li key={l.item.id} className="flex justify-between gap-2 animate-fade-in">
                <span className="truncate">{l.quantity} × {l.item.name}</span>
                <span className="tabular-nums">{formatPrice(l.item.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-dashed border-input pt-3 font-semibold">
            <span>Iš viso</span><span className="tabular-nums">{formatPrice(total)}</span>
          </div>
          <Button className="mt-4 w-full" onClick={() => setOpen(true)}>Tęsti užsakymą</Button>
        </>
      )}
    </Card>
  )
}

function MobileCartBar() {
  const { count, total, setOpen } = useCart()
  return (
    <div className={cn('fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 p-3 backdrop-blur transition-transform duration-300 lg:hidden',
      count > 0 ? 'translate-y-0' : 'translate-y-full')} aria-hidden={count === 0}>
      <Button size="lg" className="w-full" onClick={() => setOpen(true)} tabIndex={count > 0 ? 0 : -1}>
        <ShoppingBasket className="size-4" /> Krepšelis ({count}) · {formatPrice(total)}
      </Button>
    </div>
  )
}
