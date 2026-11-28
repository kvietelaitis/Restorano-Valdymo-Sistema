import { useMemo, useRef, useState } from 'react'
import { DoorOpen, RotateCw } from 'lucide-react'
import { cn, formatPrice } from '../../lib/utils'

/*
 * Floor plan of a restaurant. Positions are stored as the table centre in thousandths of the plan's
 * width (posX) and height (posY). The plan keeps a 16:10 aspect ratio and all sizes are relative to its
 * width (container query units), so it scales with the screen.
 */

const ASPECT = 16 / 10
const SNAP = 25 // 2.5 % grid

/** Table footprint in % of the plan's width (w) and height (h). */
export function tableSize(t) {
  if (t.shape === 'RECT') {
    const len = 10 + t.seats * 1                 // % of width
    const thick = len * 0.42
    const horizontal = { w: len, h: thick * ASPECT }
    return t.rotation === 90 ? { w: thick, h: len * ASPECT } : horizontal
  }
  const d = t.seats <= 2 ? 6 : t.seats <= 4 ? 7.5 : 9
  return { w: d, h: d * ASPECT }
}

/** Chair positions (% of the table box) around the table. */
function chairs(t) {
  const n = t.seats
  if (t.shape === 'ROUND' || (t.shape === 'SQUARE' && n > 4)) {
    return Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n - Math.PI / 2
      return { left: 50 + Math.cos(a) * 66, top: 50 + Math.sin(a) * 66 }
    })
  }
  if (t.shape === 'SQUARE') {
    const sides = [{ left: 50, top: -16 }, { left: 116, top: 50 }, { left: 50, top: 116 }, { left: -16, top: 50 }]
    return n <= 2 ? [sides[3], sides[1]] : sides.slice(0, n)
  }
  // RECT: chairs on the two long sides
  const vertical = t.rotation === 90
  const a = Math.ceil(n / 2), b = Math.floor(n / 2)
  const along = (count, i) => ((i + 0.5) / count) * 100
  const out = []
  for (let i = 0; i < a; i++) out.push(vertical ? { left: -18, top: along(a, i) } : { left: along(a, i), top: -22 })
  for (let i = 0; i < b; i++) out.push(vertical ? { left: 118, top: along(b, i) } : { left: along(b, i), top: 122 })
  return out
}

const STATE_STYLE = {
  ready: 'border-foreground bg-foreground text-cream',
  pending: 'border-primary bg-primary-soft text-foreground',
  busy: 'border-olive bg-olive-soft text-foreground',
  free: 'border-input bg-card text-muted-foreground',
}

/** Tables without a saved position are lined up along the bottom of the plan. */
export function withPositions(tables) {
  let i = 0
  return tables.map((t) => (t.posX != null ? t : { ...t, posX: 80 + (i++ % 9) * 105, posY: 880, unplaced: true }))
}

function overlaps(a, b) {
  const sa = tableSize(a), sb = tableSize(b)
  // in thousandths: width % × 10
  return Math.abs(a.posX - b.posX) * 2 < (sa.w + sb.w) * 10 && Math.abs(a.posY - b.posY) * 2 < (sa.h + sb.h) * 10
}

export function FloorPlan({ tables, stateOf, summaryOf, onOpen, editing, onMove, selectedId, onSelect }) {
  const ref = useRef(null)
  const drag = useRef(null)
  const [dragId, setDragId] = useState(null)

  const zones = useMemo(() => {
    const z = new Map()
    for (const t of tables) {
      if (!t.zone) continue
      const s = tableSize(t)
      const box = { l: t.posX / 10 - s.w / 2, r: t.posX / 10 + s.w / 2, t: t.posY / 10 - s.h / 2, b: t.posY / 10 + s.h / 2 }
      const cur = z.get(t.zone)
      z.set(t.zone, cur ? { l: Math.min(cur.l, box.l), r: Math.max(cur.r, box.r), t: Math.min(cur.t, box.t), b: Math.max(cur.b, box.b) } : box)
    }
    return [...z.entries()]
  }, [tables])

  const overlapping = useMemo(() => {
    if (!editing) return new Set()
    const s = new Set()
    for (let i = 0; i < tables.length; i++) for (let j = i + 1; j < tables.length; j++) {
      if (overlaps(tables[i], tables[j])) { s.add(tables[i].id); s.add(tables[j].id) }
    }
    return s
  }, [tables, editing])

  const clampPos = (t, x, y) => {
    const s = tableSize(t)
    const hw = (s.w / 2) * 10 + 10, hh = (s.h / 2) * 10 + 15
    const snap = (v) => Math.round(v / SNAP) * SNAP
    return { posX: Math.min(1000 - hw, Math.max(hw, snap(x))), posY: Math.min(1000 - hh, Math.max(hh, snap(y))) }
  }

  const onPointerDown = (e, t) => {
    if (!editing) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: t.id, startX: e.clientX, startY: e.clientY, x: t.posX, y: t.posY }
    setDragId(t.id)
    onSelect?.(t.id)
  }
  const onPointerMove = (e, t) => {
    const d = drag.current
    if (!d || d.id !== t.id) return
    const rect = ref.current.getBoundingClientRect()
    const x = d.x + ((e.clientX - d.startX) / rect.width) * 1000
    const y = d.y + ((e.clientY - d.startY) / rect.height) * 1000
    onMove(t.id, clampPos(t, x, y))
  }
  const onPointerUp = () => { drag.current = null; setDragId(null) }

  const onKeyDown = (e, t) => {
    if (!editing) return
    const step = e.shiftKey ? SNAP * 4 : SNAP
    const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key]
    if (delta) {
      e.preventDefault()
      onMove(t.id, clampPos(t, t.posX + delta[0], t.posY + delta[1]))
    } else if (e.key === 'r' || e.key === 'R') {
      onMove(t.id, { rotation: t.rotation === 90 ? 0 : 90 })
    }
  }

  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
      <div
        ref={ref}
        className={cn(
          'relative aspect-[16/10] w-full min-w-[640px] select-none rounded-xl border-[3px] border-wood/80 [container-type:inline-size]',
          'bg-[#efe6d8] bg-[repeating-linear-gradient(0deg,transparent_0_calc(5%-1px),rgb(139_105_72/0.10)_calc(5%-1px)_5%)]',
        )}
        aria-label="Restorano salės planas"
        role="group"
      >
        {/* Snap grid while editing */}
        <div aria-hidden className={cn('pointer-events-none absolute inset-0 rounded-[9px] transition-opacity duration-300',
          'bg-[linear-gradient(to_right,rgb(43_33_26/0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgb(43_33_26/0.08)_1px,transparent_1px)] bg-[size:2.5%_2.5%]',
          editing ? 'opacity-100' : 'opacity-0')} />

        {/* Zones (outlined around their tables) */}
        {zones.map(([name, b]) => (
          <div key={name} aria-hidden className="pointer-events-none absolute rounded-lg border border-dashed border-wood/25 bg-white/20 transition-all duration-300"
            style={{ left: `${b.l - 3}%`, top: `${b.t - 7}%`, width: `${b.r - b.l + 6}%`, height: `${b.b - b.t + 13}%` }}>
            <span className="absolute left-2 top-1 font-sans text-[clamp(9px,1.1cqw,12px)] font-semibold uppercase tracking-[0.14em] text-wood/50">{name}</span>
          </div>
        ))}

        {/* Entrance */}
        <div aria-hidden className="absolute -bottom-[3px] left-1/2 flex h-[3px] w-[12%] -translate-x-1/2 justify-center bg-[#efe6d8]">
          <span className="absolute bottom-2 flex items-center gap-1 text-[clamp(9px,1.1cqw,12px)] font-medium uppercase tracking-wider text-wood/60">
            <DoorOpen className="size-[1.4cqw] min-h-3 min-w-3" /> Įėjimas
          </span>
        </div>

        {tables.map((t) => {
          const s = tableSize(t)
          const state = stateOf(t)
          const summary = summaryOf?.(t)
          const selected = editing && selectedId === t.id
          const dragging = dragId === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => (editing ? onSelect?.(t.id) : onOpen(t))}
              onPointerDown={(e) => onPointerDown(e, t)}
              onPointerMove={(e) => onPointerMove(e, t)}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onKeyDown={(e) => onKeyDown(e, t)}
              aria-label={`Staliukas ${t.number}${t.zone ? `, ${t.zone}` : ''}, ${t.seats} vietos${summary ? `, ${summary.label}` : ''}${editing ? '. Tempkite arba naudokite rodykles, R – pasukti' : ''}`}
              aria-pressed={editing ? selected : undefined}
              className={cn(
                'group absolute -translate-x-1/2 -translate-y-1/2 outline-none',
                editing ? (dragging ? 'z-20 cursor-grabbing' : 'cursor-grab') : 'cursor-pointer',
                editing ? 'touch-none' : '',
                !dragging && 'transition-[left,top,width,height] duration-200 ease-out',
              )}
              style={{ left: `${t.posX / 10}%`, top: `${t.posY / 10}%`, width: `${s.w}%`, height: `${s.h}%` }}
            >
              {chairs(t).map((c, i) => (
                <span key={i} aria-hidden
                  className="absolute size-[1.5cqw] -translate-x-1/2 -translate-y-1/2 rounded-[30%] bg-[#c4a884] shadow-[inset_0_-1px_0_rgb(0_0_0/0.15)]"
                  style={{ left: `${c.left}%`, top: `${c.top}%` }} />
              ))}
              <span
                className={cn(
                  'relative flex h-full w-full flex-col items-center justify-center border-2 shadow-sm transition-[background-color,border-color,box-shadow,transform] duration-200',
                  t.shape === 'ROUND' ? 'rounded-full' : 'rounded-[12%]',
                  STATE_STYLE[state],
                  !editing && 'group-hover:-translate-y-0.5 group-hover:shadow-md group-focus-visible:ring-4 group-focus-visible:ring-primary/30',
                  editing && 'group-focus-visible:ring-4 group-focus-visible:ring-primary/30',
                  selected && 'ring-4 ring-primary/40',
                  dragging && 'scale-105 shadow-lg',
                  editing && overlapping.has(t.id) && 'outline-3 outline-offset-2 outline-dashed outline-danger',
                  t.unplaced && editing && 'border-dashed',
                )}
              >
                <span className="font-serif text-[clamp(12px,2.1cqw,26px)] font-semibold leading-none">{t.number}</span>
                {summary?.short && !editing && (
                  <span className="mt-[0.3cqw] whitespace-nowrap text-[clamp(8px,0.95cqw,12px)] font-medium leading-none opacity-90">{summary.short}</span>
                )}
                {state === 'pending' && !editing && (
                  <span aria-hidden className="absolute -right-[0.4cqw] -top-[0.4cqw] size-[1.2cqw] animate-pulse rounded-full bg-primary ring-2 ring-card" />
                )}
                {editing && t.shape === 'RECT' && selected && (
                  <RotateCw aria-hidden className="absolute -bottom-[2.4cqw] size-[1.4cqw] text-primary" />
                )}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export const summarize = (orders) => {
  if (!orders.length) return null
  const total = orders.reduce((n, o) => n + Number(o.total), 0)
  return { short: `${orders.length} · ${formatPrice(total).replace(/\s?€/, '€')}`, label: `${orders.length} aktyvūs užsakymai, ${formatPrice(total)}` }
}
