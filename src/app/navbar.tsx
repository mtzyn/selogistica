'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
// import { usePathname } from 'next/navigation'
import { motion, useScroll, useMotionValueEvent } from 'framer-motion'
import type { Variants } from 'framer-motion'

const navLinks = [
  { href: '#proceso', label: 'Proceso' },
  { href: '#por qué elegir', label: '¿Por qué elegir?' },
  { href: '#empezar', label: 'Empezar' },
]

export default function Navbar() {
  // const pathname = usePathname()
  const [open, setOpen] = React.useState(false)
  const [hidden, setHidden] = React.useState(false)
  const [elevated, setElevated] = React.useState(false)
  const lastYRef = React.useRef(0)

  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (latest) => {
    // Elevation when scrolled
    setElevated(latest > 8)
    // Hide on scroll down, show on scroll up
    const prev = lastYRef.current
    if (latest > prev && latest > 80) setHidden(true)
    else setHidden(false)
    lastYRef.current = latest
  })

  // Close mobile menu on route/hash change or scroll
  React.useEffect(() => {
    if (!open) return
    // Lock scroll while menu is open
    document.body.style.overflow = 'hidden'
    const onHashChange = () => setOpen(false)
    const onScroll = () => setOpen(false)
    window.addEventListener('hashchange', onHashChange, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener('scroll', onScroll)
    }
  }, [open])

  // Variants
  const item: Variants = {
    hidden: { opacity: 0, y: 6 },
    show: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring' as const, stiffness: 520, damping: 34 },
    },
  }

  return (
    <motion.nav
      initial={false}
      animate={{ y: hidden ? -88 : 0 }}
      transition={{ type: 'spring', stiffness: 700, damping: 40 }}
      className={`fixed inset-x-0 top-0 z-50`}
    >
      <div
        className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8`}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className={`mt-3 flex h-16 md:h-20 items-center justify-between rounded-2xl border px-4 sm:px-6 lg:px-8
            ${elevated ? 'border-slate-200/70 bg-white/40 shadow-lg' : 'border-slate-200/60 bg-white/30'}
          `}
        >
          {/* Brand */}
          <Link href="/" aria-label="Inicio" className="inline-flex items-center gap-2">
            <Image
              src="/logosl.png"
              alt="SE LOGÍSTICA"
              width={160}
              height={60}
              priority
              className="h-12 w-auto md:h-14"
            />
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((l) => (
              <motion.div key={l.href} variants={item} initial="hidden" animate="show">
                <Link
                  href={l.href}
                  className="group relative text-sm text-slate-700 hover:text-slate-900 transition-colors"
                >
                  {l.label}
                  <span className="absolute inset-x-0 -bottom-1 h-px scale-x-0 bg-slate-800/40 transition-transform duration-300 group-hover:scale-x-100" />
                </Link>
              </motion.div>
            ))}
            <a
              href="https://wa.me/50661246667?text=Hola%2C%20me%20gustar%C3%ADa%20crear%20un%20casillero."
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Abrir WhatsApp: crear casillero"
              className="hidden lg:inline-flex rounded-lg bg-white px-5 py-2.5 text-slate-900 ring-1 ring-slate-300 hover:bg-slate-50 transition-colors shadow-sm"
            >
              Crear casillero
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            aria-label="Abrir menú"
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-slate-700"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative h-5 w-6">
              {/* Top bar */}
              <motion.span
                initial={false}
                animate={{ y: open ? 8 : 0, rotate: open ? 45 : 0 }}
                transition={{ type: 'spring', stiffness: 700, damping: 32 }}
                className="absolute left-0 right-0 top-0 h-[2px] bg-slate-800"
              />
              {/* Middle bar */}
              <motion.span
                initial={false}
                animate={{ opacity: open ? 0 : 1 }}
                transition={{ duration: 0.15 }}
                className="absolute left-0 right-0 top-1/2 -mt-[1px] h-[2px] bg-slate-800"
              />
              {/* Bottom bar */}
              <motion.span
                initial={false}
                animate={{ y: open ? -8 : 0, rotate: open ? -45 : 0 }}
                transition={{ type: 'spring', stiffness: 700, damping: 32 }}
                className="absolute left-0 right-0 bottom-0 h-[2px] bg-slate-800"
              />
            </span>
          </button>
        </motion.div>
      </div>

      {/* Backdrop overlay (mobile) */}
      <motion.div
        initial={false}
        animate={{ opacity: open ? 1 : 0, pointerEvents: open ? 'auto' : 'none' }}
        transition={{ duration: 0.2 }}
        className="md:hidden fixed inset-0 z-30 bg-black/40"
        onClick={() => setOpen(false)}
      />

      {/* Mobile sheet */}
      <motion.div
        id="mobile-nav"
        initial={false}
        animate={{ y: open ? 0 : -16, opacity: open ? 1 : 0, pointerEvents: open ? 'auto' : 'none' }}
        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
        className="md:hidden fixed inset-x-0 top-[88px] md:top-[96px] z-40 max-h-[calc(100svh-96px)] overflow-auto pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl">
            <nav className="flex flex-col">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="rounded-xl px-4 py-3 text-lg text-slate-800 hover:bg-slate-100 active:bg-slate-200 transition-colors"
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </Link>
              ))}
              <a
                href="https://wa.me/50661246667?text=Hola%2C%20me%20gustar%C3%ADa%20crear%20un%20casillero."
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir WhatsApp: crear casillero"
                className="mt-3 rounded-xl bg-white px-4 py-3 text-center text-slate-900 ring-1 ring-slate-300 hover:bg-slate-50 active:scale-[0.98] transition-all duration-150 shadow-sm"
                onClick={() => setOpen(false)}
              >
                Crear casillero
              </a>
            </nav>
          </div>
        </div>
      </motion.div>
    </motion.nav>
  )
}