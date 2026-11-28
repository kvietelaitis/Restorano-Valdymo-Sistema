import { createContext, useContext, useEffect, useState } from 'react'
import { Restaurants } from './api'

/**
 * The location (restaurant of the chain) the visitor is ordering from – asked first, like on
 * restaurant-chain sites – plus the table context when the visitor came from a table's QR code.
 */
const LocationContext = createContext(null)
const LOC_KEY = 'smukle.location'
const QR_KEY = 'smukle.qr'

const read = (store, key) => { try { return JSON.parse(store.getItem(key)) } catch { return null } }
const write = (store, key, v) => { try { v ? store.setItem(key, JSON.stringify(v)) : store.removeItem(key) } catch { /* ignore */ } }

export function LocationProvider({ children }) {
  const [locations, setLocations] = useState(null)
  const [selectedId, setSelectedId] = useState(() => read(localStorage, LOC_KEY))
  const [qr, setQrState] = useState(() => read(sessionStorage, QR_KEY))
  const [pickerOpen, setPickerOpen] = useState(false)

  const reloadLocations = () => Restaurants.list().then(setLocations).catch(() => setLocations([]))
  useEffect(() => { reloadLocations() }, [])

  const location = locations?.find((l) => l.id === selectedId) ?? null

  const value = {
    locations, location, selectedId, reloadLocations,
    pickerOpen, openPicker: () => setPickerOpen(true), closePicker: () => setPickerOpen(false),
    selectLocation(id) {
      setSelectedId(id)
      write(localStorage, LOC_KEY, id)
      if (qr && qr.restaurantId !== id) { setQrState(null); write(sessionStorage, QR_KEY, null) }
    },
    /** Table the visitor sits at (from a scanned QR code) – kept for this browser session. */
    qr,
    setQr(next) { setQrState(next); write(sessionStorage, QR_KEY, next) },
  }
  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
}

export const useLocationContext = () => useContext(LocationContext)
