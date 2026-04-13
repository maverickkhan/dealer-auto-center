import { useState, type ReactNode } from 'react'
import { TextField } from './TextField'
import { EyeIcon, EyeOffIcon } from './icons'

type Props = {
  name: string
  label: ReactNode
  placeholder?: string
  autoComplete?: 'new-password' | 'current-password'
  value: string
  onChange: (value: string) => void
  onBlur?: (value: string) => void
  error?: string
  describedBy?: string
  labelAction?: ReactNode
}

export function PasswordField(props: Props) {
  const [visible, setVisible] = useState(false)
  const toggle = (
    <button
      type="button"
      onClick={() => setVisible((v) => !v)}
      aria-label={visible ? 'Hide password' : 'Show password'}
      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-400 hover:bg-white/10 hover:text-white"
    >
      {visible ? <EyeOffIcon /> : <EyeIcon />}
    </button>
  )
  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      rightSlot={toggle}
    />
  )
}
