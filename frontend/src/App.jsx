import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { About } from './pages/About'
import { RestaurantMenu } from './pages/RestaurantMenu'
import { Login, Register } from './pages/Auth'
import { MyOrders } from './pages/MyOrders'
import { Admin } from './pages/Admin'
import { NotFound } from './pages/NotFound'
import { QrEntry } from './pages/QrEntry'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="apie" element={<About />} />
        <Route path="vietos/:id" element={<RestaurantMenu />} />
        <Route path="prisijungti" element={<Login />} />
        <Route path="registracija" element={<Register />} />
        <Route path="mano-uzsakymai" element={<MyOrders />} />
        <Route path="admin" element={<Admin />} />
        <Route path="qr/:token" element={<QrEntry />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
