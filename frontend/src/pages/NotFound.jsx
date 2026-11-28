import { Link } from 'react-router-dom'
import { Page } from '../components/Layout'
import { buttonClass } from '../components/ui/button'

export function NotFound() {
  return (
    <Page className="py-24 text-center">
      <p className="font-serif text-6xl font-semibold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-semibold">Puslapis nerastas</h1>
      <p className="mt-2 text-muted-foreground">Tokio puslapio nėra – gal jis buvo perkeltas.</p>
      <Link to="/" className={buttonClass({ className: 'mt-6' })}>Grįžti į pradžią</Link>
    </Page>
  )
}
