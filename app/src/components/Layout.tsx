import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <div className="glow-orb glow-orb--a" />
      <div className="glow-orb glow-orb--b" />
      <div className="glow-orb glow-orb--c" />

      <div className="relative z-10 flex min-h-dvh flex-col">
        <Header />
        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="mx-auto w-full max-w-7xl flex-1 px-5 pb-24 pt-8 sm:px-8"
        >
          {children}
        </motion.main>
        <Footer />
      </div>
    </div>
  )
}

function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-white/5 bg-ink-950/60 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <NavLink to="/inventory" className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 via-purple-500 to-accent-500 shadow-lg shadow-brand-500/40">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 17h14l-1.5-6a2 2 0 0 0-2-1.5h-7a2 2 0 0 0-2 1.5L5 17Z" />
              <circle cx="8" cy="17" r="2" />
              <circle cx="16" cy="17" r="2" />
            </svg>
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg font-semibold text-white">
              Dealers<span className="text-brand-400">Auto</span>
            </div>
            <div className="-mt-0.5 text-[10px] uppercase tracking-[0.2em] text-ink-400">
              Center
            </div>
          </div>
        </NavLink>

        <nav
          aria-label="Primary"
          className="flex items-center gap-1 rounded-2xl border border-white/10 bg-white/5 p-1 backdrop-blur"
        >
          <NavItem to="/inventory" label="Inventory" />
          <NavItem to="/signin" label="Sign In" />
          <NavItem to="/signup" label="Sign Up" />
        </nav>
      </div>
    </header>
  )
}

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `relative rounded-xl px-4 py-1.5 text-sm font-medium transition-colors ${
          isActive ? 'text-white' : 'text-ink-300 hover:text-white'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span
              layoutId="nav-pill"
              className="absolute inset-0 rounded-xl bg-gradient-to-r from-brand-500/80 to-accent-500/80 shadow-lg shadow-brand-500/30"
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            />
          )}
          <span className="relative z-10">{label}</span>
        </>
      )}
    </NavLink>
  )
}

function Footer() {
  return (
    <footer className="border-t border-white/5 py-6 text-center text-xs text-ink-400">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <span className="text-ink-200">DealersAutoCenter</span> &middot; React &middot; TypeScript
        &middot; Tailwind v4 &middot; Framer Motion
      </div>
    </footer>
  )
}
