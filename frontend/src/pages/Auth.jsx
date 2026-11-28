import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, KeyRound } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { useToast } from '../lib/toast'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Checkbox, Field, Input } from '../components/ui/form'
import { Alert, Spinner } from '../components/ui/misc'
import { LogoMark } from '../components/Logo'

const DEMO = [
  { label: 'Administratorius', email: 'admin@smukle.lt', password: 'Admin123!' },
  { label: 'Padavėja (Senamiestis)', email: 'egle@smukle.lt', password: 'Padavejas1!' },
  { label: 'Klientas', email: 'jonas@pastas.lt', password: 'Jonas123!' },
]

function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-14">
      <div className="mb-6 flex flex-col items-center text-center text-primary">
        <LogoMark className="size-10" />
        <h1 className="mt-4 text-3xl font-semibold text-foreground">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <Card className="animate-fade-up p-6">{children}</Card>
      <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>
    </div>
  )
}

function PasswordInput(props) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <Input {...props} type={show ? 'text' : 'password'} className="pr-10" />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Slėpti slaptažodį' : 'Rodyti slaptažodį'}
        className="absolute right-1 top-1/2 -translate-y-1/2 rounded p-2 text-muted-foreground transition-colors hover:text-foreground cursor-pointer">
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  )
}

const homeFor = (user) => (user.role === 'ADMIN' || user.role === 'WAITER' ? '/admin' : '/')

export function Login() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const from = useLocation().state?.from
  const toast = useToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user && !busy) return <Navigate to={homeFor(user)} replace />

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const u = await login(email, password)
      toast(`Sveiki sugrįžę, ${u.name}!`)
      navigate(from ?? homeFor(u), { replace: true })
    } catch (err) {
      setError(err.status === 401 ? 'Neteisingas el. paštas arba slaptažodis.' : err.message)
      setBusy(false)
    }
  }

  return (
    <AuthCard title="Prisijungimas" subtitle="Prisijunkite, kad matytumėte savo užsakymus"
      footer={<>Neturite paskyros? <Link to="/registracija" className="font-medium text-primary underline-offset-4 hover:underline">Registruokitės</Link></>}>
      <form onSubmit={submit} className="grid gap-4" noValidate={false}>
        <Field label="El. paštas" required>
          {(p) => <Input {...p} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vardas@pastas.lt" />}
        </Field>
        <Field label="Slaptažodis" required>
          {(p) => <PasswordInput {...p} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />}
        </Field>
        {error && <Alert>{error}</Alert>}
        <Button type="submit" size="lg" disabled={busy}>{busy && <Spinner />} Prisijungti</Button>
      </form>
      <div className="mt-6 rounded-md border border-dashed border-input p-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground"><KeyRound aria-hidden className="size-3.5" /> Demonstracinės paskyros</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DEMO.map((d) => (
            <Button key={d.email} variant="secondary" size="sm" onClick={() => { setEmail(d.email); setPassword(d.password) }}>{d.label}</Button>
          ))}
        </div>
      </div>
    </AuthCard>
  )
}

export function Register() {
  const { register, user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', terms: false })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  if (user && !busy) return <Navigate to="/" replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) return setErrors({ confirm: 'Slaptažodžiai nesutampa' })
    setBusy(true); setErrors({})
    try {
      await register(form)
      toast('Paskyra sukurta – sveiki atvykę!')
      navigate('/', { replace: true })
    } catch (err) {
      setErrors(err.fieldErrors ?? {})
      setError(err.status === 409 ? 'Šis el. paštas jau užregistruotas.' : err.message)
      setBusy(false)
    }
  }

  return (
    <AuthCard title="Registracija" subtitle="Sukurkite paskyrą ir sekite savo užsakymus"
      footer={<>Jau turite paskyrą? <Link to="/prisijungti" className="font-medium text-primary underline-offset-4 hover:underline">Prisijunkite</Link></>}>
      <form onSubmit={submit} className="grid gap-4">
        <Field label="Vardas" required error={errors.name}>
          {(p) => <Input {...p} type="text" autoComplete="name" maxLength={100} value={form.name} onChange={set('name')} />}
        </Field>
        <Field label="El. paštas" required error={errors.email}>
          {(p) => <Input {...p} type="email" autoComplete="email" maxLength={100} value={form.email} onChange={set('email')} />}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Slaptažodis" required error={errors.password} hint="Bent 8 simboliai">
            {(p) => <PasswordInput {...p} autoComplete="new-password" minLength={8} maxLength={72} value={form.password} onChange={set('password')} />}
          </Field>
          <Field label="Pakartokite" required error={errors.confirm}>
            {(p) => <PasswordInput {...p} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} />}
          </Field>
        </div>
        <Checkbox required checked={form.terms} onChange={set('terms')} label="Sutinku su naudojimosi taisyklėmis"
          description="Jūsų duomenis naudosime tik užsakymams vykdyti." />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" size="lg" disabled={busy}>{busy && <Spinner />} Sukurti paskyrą</Button>
      </form>
    </AuthCard>
  )
}
