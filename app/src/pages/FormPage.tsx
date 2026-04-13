import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { TextField } from '../components/form/TextField'
import { PasswordField } from '../components/form/PasswordField'
import { LegalModal } from '../components/LegalModal'

type FormValues = {
  fullName: string
  email: string
  phone: string
  password: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
// Phone: allowed characters are digits, spaces, dashes, parens, dots, plus a single
// leading '+'. The *real* check below counts digits — between 7 and 15 per ITU E.164.
const phoneAllowedRe = /^\+?[\d\s\-().]+$/

function countDigits(s: string): number {
  return (s.match(/\d/g) ?? []).length
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}

  if (!values.fullName.trim()) {
    errors.fullName = 'Full name is required'
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Enter at least 2 characters'
  }

  if (!values.email.trim()) {
    errors.email = 'Email is required'
  } else if (!emailRe.test(values.email.trim())) {
    errors.email = 'Enter a valid email address'
  }

  const phone = values.phone.trim()
  if (!phone) {
    errors.phone = 'Phone number is required'
  } else if (!phoneAllowedRe.test(phone)) {
    errors.phone = 'Enter a valid phone number'
  } else {
    const digits = countDigits(phone)
    if (digits < 7 || digits > 15) {
      errors.phone = 'Enter a valid phone number'
    }
  }

  if (!values.password) {
    errors.password = 'Password is required'
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters'
  }

  return errors
}

function passwordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0
  if (pw.length >= 6) score++
  if (pw.length >= 10) score++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  const labels = ['Too short', 'Weak', 'Okay', 'Good', 'Strong', 'Excellent']
  const colors = ['#e9106c', '#ff5ea8', '#f59e0b', '#facc15', '#10b981', '#10b981']
  return { score, label: labels[score], color: colors[score] }
}

export function FormPage() {
  const [values, setValues] = useState<FormValues>({
    fullName: '',
    email: '',
    phone: '',
    password: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof FormValues, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [legalOpen, setLegalOpen] = useState<'terms' | 'privacy' | null>(null)

  const update = (key: keyof FormValues) => (value: string) => {
    const next = { ...values, [key]: value }
    setValues(next)
    if (touched[key]) setErrors(validate(next))
    if (submitted) setSubmitted(false)
  }

  const onBlur = (key: keyof FormValues) => (value: string) => {
    setTouched((t) => ({ ...t, [key]: true }))
    // Validate against the DOM value to avoid the stale-closure trap when
    // onChange and onBlur fire in the same tick.
    setErrors(validate({ ...values, [key]: value }))
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    setTouched({ fullName: true, email: true, phone: true, password: true })
    if (Object.keys(nextErrors).length === 0) setSubmitted(true)
  }

  const resetForm = () => {
    setValues({ fullName: '', email: '', phone: '', password: '' })
    setErrors({})
    setTouched({})
    setSubmitted(false)
  }

  const strength = passwordStrength(values.password)

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <aside className="lg:col-span-2">
        <div className="glass-strong sticky top-24 overflow-hidden rounded-3xl p-8">
          <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br from-brand-500/40 to-accent-500/30 blur-3xl" />
          <div className="relative flex flex-col gap-5">
            <span className="chip w-fit">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
              Secure signup
            </span>
            <h1 className="text-4xl font-semibold leading-tight text-white">
              Join the <span className="gradient-text">DealersAuto</span> community.
            </h1>
            <p className="text-base text-ink-300">
              Create your account to save favourites, get price alerts on the cars you love, and book
              test drives in seconds.
            </p>
            <ul className="mt-2 flex flex-col gap-3 text-sm text-ink-200">
              <Benefit>Zero spam, ever</Benefit>
              <Benefit>Price drop notifications</Benefit>
              <Benefit>Exclusive member-only deals</Benefit>
            </ul>
          </div>
        </div>
      </aside>

      <div className="lg:col-span-3">
        <form
          noValidate
          onSubmit={onSubmit}
          className="glass-strong flex flex-col gap-5 rounded-3xl p-8"
        >
          <header className="flex flex-col gap-1">
            <h2 className="font-display text-2xl font-semibold text-white">Create your account</h2>
            <p className="text-sm text-ink-300">
              Already registered?{' '}
              <Link to="/signin" className="text-brand-300 underline-offset-4 hover:underline">
                Sign in instead
              </Link>
            </p>
          </header>

          <TextField
            label="Full name"
            name="fullName"
            autoComplete="name"
            placeholder="Jane Doe"
            value={values.fullName}
            onChange={update('fullName')}
            onBlur={onBlur('fullName')}
            error={touched.fullName ? errors.fullName : undefined}
          />

          <TextField
            label="Email address"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@domain.com"
            value={values.email}
            onChange={update('email')}
            onBlur={onBlur('email')}
            error={touched.email ? errors.email : undefined}
          />

          <TextField
            label="Phone number"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+1 (555) 123-4567"
            value={values.phone}
            onChange={update('phone')}
            onBlur={onBlur('phone')}
            error={touched.phone ? errors.phone : undefined}
          />

          <PasswordField
            name="password"
            label="Password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            value={values.password}
            onChange={update('password')}
            onBlur={onBlur('password')}
            error={touched.password ? errors.password : undefined}
            describedBy={values.password ? 'password-strength' : undefined}
          />

          {values.password && (
            <div id="password-strength" className="-mt-3 flex items-center gap-2">
              <div className="flex flex-1 gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-1 flex-1 rounded-full transition-colors"
                    style={{
                      background:
                        i < strength.score ? strength.color : 'rgba(255,255,255,0.08)',
                    }}
                  />
                ))}
              </div>
              <span
                className="min-w-20 text-right text-xs font-medium"
                style={{ color: strength.color }}
              >
                {strength.label}
              </span>
            </div>
          )}

          <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-ink-400">
              By signing up you agree to our{' '}
              <button
                type="button"
                onClick={() => setLegalOpen('terms')}
                className="text-ink-200 underline-offset-4 hover:underline"
              >
                Terms
              </button>{' '}
              &amp;{' '}
              <button
                type="button"
                onClick={() => setLegalOpen('privacy')}
                className="text-ink-200 underline-offset-4 hover:underline"
              >
                Privacy Policy
              </button>
              .
            </p>
            <button type="submit" className="btn-primary">
              Create account
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <AnimatePresence>
            {submitted && <SuccessBanner values={values} onReset={resetForm} />}
          </AnimatePresence>
        </form>
      </div>

      <LegalModal kind={legalOpen} onClose={() => setLegalOpen(null)} />
    </div>
  )
}

function SuccessBanner({ values, onReset }: { values: FormValues; onReset: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.98 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5"
      role="status"
    >
      <div className="flex items-start gap-4">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-500/20">
          <svg
            className="h-5 w-5 text-emerald-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="font-display text-lg font-semibold text-white">
            Welcome aboard, {values.fullName.split(' ')[0]}!
          </h3>
          <p className="mt-1 text-sm text-ink-200">
            Your account has been created. A confirmation email is on its way to{' '}
            <span className="text-white">{values.email}</span>.
          </p>
          <button
            type="button"
            onClick={onReset}
            className="mt-3 text-xs font-semibold uppercase tracking-wider text-emerald-300 hover:text-emerald-200"
          >
            Register another account →
          </button>
        </div>
      </div>
    </motion.div>
  )
}

function Benefit({ children }: { children: string }) {
  return (
    <li className="flex items-center gap-3">
      <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-500/20 text-brand-300">
        <svg
          className="h-3.5 w-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </span>
      {children}
    </li>
  )
}
