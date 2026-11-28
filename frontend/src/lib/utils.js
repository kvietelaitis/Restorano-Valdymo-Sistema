import { clsx } from 'clsx'

export const cn = (...args) => clsx(...args)

const money = new Intl.NumberFormat('lt-LT', { style: 'currency', currency: 'EUR' })
export const formatPrice = (n) => money.format(Number(n ?? 0))

const dateTime = new Intl.DateTimeFormat('lt-LT', { dateStyle: 'medium', timeStyle: 'short' })
export const formatDateTime = (iso) => (iso ? dateTime.format(new Date(iso)) : '')

export const CATEGORIES = [
  { value: 'APPETIZER', label: 'Užkandžiai' },
  { value: 'SOUP', label: 'Sriubos' },
  { value: 'SALAD', label: 'Salotos' },
  { value: 'MAIN', label: 'Pagrindiniai' },
  { value: 'DESSERT', label: 'Desertai' },
  { value: 'DRINK', label: 'Gėrimai' },
]
export const categoryLabel = (v) => CATEGORIES.find((c) => c.value === v)?.label ?? v

export const STATUSES = [
  { value: 'PENDING', label: 'Laukia patvirtinimo' },
  { value: 'ACCEPTED', label: 'Priimtas' },
  { value: 'PREPARING', label: 'Gaminamas' },
  { value: 'READY', label: 'Paruoštas' },
  { value: 'SERVED', label: 'Atiduotas' },
  { value: 'CANCELLED', label: 'Atšauktas' },
]
export const statusLabel = (v) => STATUSES.find((s) => s.value === v)?.label ?? v

export const SOURCES = {
  QR: { label: 'QR kodas', short: 'QR' },
  STAFF: { label: 'Padavėjas', short: 'Padavėjas' },
  ONLINE: { label: 'Internetu', short: 'Internetu' },
}
export const isActive = (o) => o.status !== 'SERVED' && o.status !== 'CANCELLED'
