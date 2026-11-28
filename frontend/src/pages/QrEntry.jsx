import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { QrCode } from 'lucide-react'
import { Tables } from '../lib/api'
import { useLocationContext } from '../lib/location'
import { Page } from '../components/Layout'
import { buttonClass } from '../components/ui/button'
import { EmptyState, Loading } from '../components/ui/misc'

/** Target of a table's QR code: /qr/:token → remembers the table and opens that location's menu. */
export function QrEntry() {
  const { token } = useParams()
  const { selectLocation, setQr } = useLocationContext()
  const navigate = useNavigate()
  const [error, setError] = useState(null)

  useEffect(() => {
    Tables.resolveQr(token)
      .then((t) => {
        selectLocation(t.restaurantId)
        setQr({ token, restaurantId: t.restaurantId, tableNumber: t.tableNumber, zone: t.zone })
        navigate(`/vietos/${t.restaurantId}`, { replace: true })
      })
      .catch(setError)
  }, [token]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!error) return <Loading label="Ieškome jūsų staliuko…" />
  return (
    <Page>
      <EmptyState icon={QrCode} title="QR kodas negalioja">
        <p>Šis kodas nepriklauso jokiam staliukui. Paprašykite padavėjo pagalbos arba pasirinkite vietą patys.</p>
        <Link to="/?keisti" className={buttonClass({ className: 'mt-4' })}>Pasirinkti vietą</Link>
      </EmptyState>
    </Page>
  )
}
