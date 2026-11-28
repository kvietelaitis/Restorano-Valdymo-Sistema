import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

/** Renders a QR code as inline SVG (scales with its container). */
export function QrCodeImage({ value, className, label }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    QRCode.toString(value, { type: 'svg', margin: 1, color: { dark: '#2b211a', light: '#fffdf9' } }).then(setSvg)
  }, [value])
  return <div role="img" aria-label={label} className={className} dangerouslySetInnerHTML={{ __html: svg }} />
}

export const qrPngDataUrl = (value) =>
  QRCode.toDataURL(value, { width: 600, margin: 2, color: { dark: '#2b211a', light: '#ffffff' } })
