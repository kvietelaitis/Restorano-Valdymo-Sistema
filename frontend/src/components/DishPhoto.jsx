import { photoFor } from '../lib/photos'
import { categoryLabel, cn } from '../lib/utils'

/** Dish photo; dishes without a photo get a plain paper tile with the category name. */
export function DishPhoto({ item, className }) {
  const src = photoFor(item.name)
  const off = !item.available
  return (
    <div className={cn('photo @container aspect-[4/3] overflow-hidden bg-muted', className)}>
      {src ? (
        <img src={src} alt={item.name} loading="lazy" width="900" height="675"
          className={cn('size-full object-cover', off && 'grayscale')} />
      ) : (
        <div className="grid size-full place-items-center p-1 text-center font-serif text-[0.6rem] italic text-muted-foreground @[8rem]:text-base">
          {categoryLabel(item.category)}
        </div>
      )}
    </div>
  )
}
