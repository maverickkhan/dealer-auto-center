import { useState, type FormEvent } from 'react'
import { Modal } from './Modal'
import { TextField } from './form/TextField'

type Props = {
  open: boolean
  onClose: () => void
  initialEmail?: string
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function ForgotPasswordModal({ open, onClose, initialEmail = '' }: Props) {
  const [email, setEmail] = useState(initialEmail)
  const [error, setError] = useState<string | undefined>(undefined)
  const [sent, setSent] = useState(false)

  // Reset state when the dialog transitions from closed → open so a previous
  // attempt doesn't leak through. Derived-state pattern (React 19 forbids
  // setState inside useEffect, so we do it during render gated by a change check).
  const [wasOpen, setWasOpen] = useState(open)
  if (wasOpen !== open) {
    setWasOpen(open)
    if (open) {
      setEmail(initialEmail)
      setError(undefined)
      setSent(false)
    }
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) {
      setError('Email is required')
      return
    }
    if (!emailRe.test(trimmed)) {
      setError('Enter a valid email address')
      return
    }
    setError(undefined)
    setSent(true)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title="Reset your password"
      description="Enter your email and we'll send you a reset link."
      footer={
        sent ? (
          <button type="button" onClick={onClose} className="btn-primary">
            Done
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-ink-200 hover:border-white/20 hover:bg-white/10 hover:text-white"
            >
              Cancel
            </button>
            <button type="submit" form="forgot-password-form" className="btn-primary">
              Send reset link
            </button>
          </>
        )
      }
    >
      {sent ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4"
        >
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-500/20">
            <svg
              className="h-4 w-4 text-emerald-300"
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
          <p className="text-sm text-ink-100">
            If an account exists for <span className="text-white">{email}</span>, a reset link is on its way. Check your inbox in a minute.
          </p>
        </div>
      ) : (
        <form id="forgot-password-form" onSubmit={onSubmit} noValidate>
          <TextField
            label="Email address"
            name="forgot-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@domain.com"
            value={email}
            onChange={setEmail}
            error={error}
          />
        </form>
      )}
    </Modal>
  )
}
