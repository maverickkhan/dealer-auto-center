import { AnimatePresence } from 'framer-motion'
import type { FocusEvent, ChangeEvent, ReactNode } from 'react'
import { ErrorLine } from './ErrorLine'

type TextFieldProps = {
  label: ReactNode
  name: string
  type?: string
  placeholder?: string
  autoComplete?: string
  value: string
  onChange: (value: string) => void
  onBlur?: (value: string) => void
  error?: string
  describedBy?: string
  inputMode?: 'text' | 'tel' | 'email' | 'numeric'
  rightSlot?: ReactNode
  labelAction?: ReactNode
}

export function TextField({
  label,
  name,
  type = 'text',
  placeholder,
  autoComplete,
  value,
  onChange,
  onBlur,
  error,
  describedBy,
  inputMode,
  rightSlot,
  labelAction,
}: TextFieldProps) {
  const errorId = `${name}-error`
  const describedBySpec = [error && errorId, describedBy].filter(Boolean).join(' ') || undefined
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label htmlFor={name} className="text-sm font-medium text-ink-100">
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={type}
          inputMode={inputMode}
          placeholder={placeholder}
          autoComplete={autoComplete}
          value={value}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          onBlur={(e: FocusEvent<HTMLInputElement>) => onBlur?.(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBySpec}
          className={`field ${rightSlot ? 'pr-12' : ''} ${error ? 'field-error' : ''}`}
        />
        {rightSlot}
      </div>
      <AnimatePresence>
        {error && <ErrorLine id={errorId} message={error} />}
      </AnimatePresence>
    </div>
  )
}
