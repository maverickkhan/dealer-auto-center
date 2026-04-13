import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { TextField } from '../components/form/TextField'
import { PasswordField } from '../components/form/PasswordField'
import { ForgotPasswordModal } from '../components/ForgotPasswordModal'

type Values = { email: string; password: string }
type Errors = Partial<Record<keyof Values, string>>

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(v: Values): Errors {
  const errors: Errors = {}
  if (!v.email.trim()) errors.email = 'Email is required'
  else if (!emailRe.test(v.email.trim())) errors.email = 'Enter a valid email address'

  if (!v.password) errors.password = 'Password is required'
  else if (v.password.length < 6) errors.password = 'Password must be at least 6 characters'
  return errors
}

export function SignInPage() {
  const [values, setValues] = useState<Values>({ email: '', password: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({})
  const [signedIn, setSignedIn] = useState(false)
  const [remember, setRemember] = useState(true)
  const [forgotOpen, setForgotOpen] = useState(false)

  const update = (key: keyof Values) => (value: string) => {
    const next = { ...values, [key]: value }
    setValues(next)
    if (touched[key]) setErrors(validate(next))
    if (signedIn) setSignedIn(false)
  }

  const onBlur = (key: keyof Values) => (value: string) => {
    setTouched((t) => ({ ...t, [key]: true }))
    // Validate against the DOM value to avoid the stale-closure trap.
    setErrors(validate({ ...values, [key]: value }))
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    setTouched({ email: true, password: true })
    if (Object.keys(nextErrors).length === 0) setSignedIn(true)
  }

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <aside className="lg:col-span-2">
        <div className="glass-strong sticky top-24 overflow-hidden rounded-3xl p-8">
          <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-gradient-to-br from-brand-500/40 to-accent-500/30 blur-3xl" />
          <div className="relative flex flex-col gap-5">
            <span className="chip w-fit">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Member access
            </span>
            <h1 className="text-4xl font-semibold leading-tight text-white">
              Welcome back to <span className="gradient-text">DealersAuto</span>.
            </h1>
            <p className="text-base text-ink-300">
              Sign in to pick up where you left off — saved cars, price alerts, and booked
              test drives are waiting for you.
            </p>
            <div className="mt-2 rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-ink-400">Demo credentials</p>
              <p className="mt-2 font-mono text-sm text-ink-100">demo@dealersauto.com</p>
              <p className="font-mono text-sm text-ink-100">password123</p>
            </div>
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
            <h2 className="font-display text-2xl font-semibold text-white">Sign in</h2>
            <p className="text-sm text-ink-300">
              New around here?{' '}
              <Link to="/signup" className="text-brand-300 underline-offset-4 hover:underline">
                Create an account
              </Link>
            </p>
          </header>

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

          <PasswordField
            name="password"
            label="Password"
            autoComplete="current-password"
            placeholder="Your password"
            value={values.password}
            onChange={update('password')}
            onBlur={onBlur('password')}
            error={touched.password ? errors.password : undefined}
            labelAction={
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-xs text-brand-300 underline-offset-4 hover:underline"
              >
                Forgot password?
              </button>
            }
          />

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-200">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 cursor-pointer rounded border-white/20 bg-white/5 accent-brand-500"
            />
            Keep me signed in
          </label>

          <button type="submit" className="btn-primary w-full sm:w-auto sm:self-start">
            Sign in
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

          <AnimatePresence>
            {signedIn && (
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
                      Signed in — welcome back!
                    </h3>
                    <p className="mt-1 text-sm text-ink-200">
                      You're authenticated as <span className="text-white">{values.email}</span>.
                      {remember ? ' We\u2019ll keep you signed in on this device.' : ''}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>

      <ForgotPasswordModal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        initialEmail={values.email}
      />
    </div>
  )
}
