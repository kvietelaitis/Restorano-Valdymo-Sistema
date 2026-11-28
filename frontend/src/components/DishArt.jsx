import { cn } from '../lib/utils'

/** Small line illustrations per menu category (inline SVG, scales with its container). */
const paths = {
  SOUP: (
    <>
      <path d="M12 30h40c0 11-9 18-20 18s-20-7-20-18z" />
      <path d="M8 30h48" />
      <path d="M24 22c-3-4 3-6 0-10M32 22c-3-4 3-6 0-10M40 22c-3-4 3-6 0-10" className="steam" />
    </>
  ),
  MAIN: (
    <>
      <circle cx="32" cy="34" r="18" />
      <circle cx="32" cy="34" r="11" />
      <path d="M8 16v12M5 16v6a3 3 0 0 0 6 0v-6M56 16c-3 2-4 6-4 10h4v12" />
    </>
  ),
  APPETIZER: (
    <>
      <path d="M14 42c-2-12 8-20 18-20s20 8 18 20z" />
      <path d="M24 30l-3 5M32 28l-2 6M40 30l-2 5" />
      <path d="M10 46h44" />
    </>
  ),
  SALAD: (
    <>
      <path d="M10 32h44c0 10-10 16-22 16S10 42 10 32z" />
      <path d="M20 32c0-8 4-14 10-16M34 32c0-6 6-12 12-12M26 30c2-6 8-10 12-10" />
    </>
  ),
  DESSERT: (
    <>
      <path d="M16 44l16-26 16 26z" />
      <path d="M16 44h32M22 36h20" />
      <circle cx="32" cy="14" r="3" />
    </>
  ),
  DRINK: (
    <>
      <path d="M20 14h24l-3 34H23z" />
      <path d="M21 24h22" />
      <path d="M44 22h4a4 4 0 0 1 0 12h-5" />
    </>
  ),
}

export function DishArt({ category, className, muted }) {
  return (
    <div className={cn('grid aspect-square place-items-center rounded-md', muted ? 'bg-muted' : 'bg-primary-soft', className)}>
      <svg viewBox="0 0 64 64" aria-hidden className={cn('illustration w-3/5', muted ? 'text-muted-foreground' : 'text-primary')}
        fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {paths[category] ?? paths.MAIN}
      </svg>
    </div>
  )
}
