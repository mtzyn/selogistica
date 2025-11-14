'use client'

import React, { useEffect, useRef } from 'react'
import { motion, cubicBezier, useScroll, useTransform } from 'framer-motion'
import type { Variants, MotionValue } from 'framer-motion'
import Navbar from './navbar'
import CookieBanner from '@/components/CookieBanner'

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: cubicBezier(0.16, 1, 0.3, 1) },
  },
}

const stagger: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
}

// Hero animations — professional, minimal
const titleStagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.03 } },
}
const letterVariant: Variants = {
  hidden: { opacity: 0, y: 8, filter: "blur(4px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.48, ease: cubicBezier(0.2, 0.8, 0.2, 1) },
  },
}
const subtitleStagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.035, delayChildren: 0.12 } },
}
const wordVariant: Variants = {
  hidden: { opacity: 0, y: 6 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: cubicBezier(0.2, 0.8, 0.2, 1) },
  },
}

const TITLE_TEXT = "SELOGÍSTICA"
const SUBTITLE_TEXT = "TU SOCIO ESTRATÉGICO EN LOGÍSTICA"

// Componente decorativo: blobs animados
function FloatingBlobs({ y1, y2, r1, r2 }: { y1?: MotionValue<number>; y2?: MotionValue<number>; r1?: MotionValue<number>; r2?: MotionValue<number> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 0.7, scale: 1 }}
        transition={{ duration: 1.2 }}
        className="absolute -top-24 -left-24 h-[36rem] w-[36rem] rounded-full blur-3xl"
        style={{ y: y1, rotate: r1, background: 'radial-gradient(60% 60% at 50% 50%, hsl(200 90% 55% / .35) 0%, transparent 70%)' }}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 0.6, scale: 1 }}
        transition={{ duration: 1.2, delay: .1 }}
        className="absolute -bottom-40 -right-32 h-[42rem] w-[42rem] rounded-full blur-3xl"
        style={{ y: y2, rotate: r2, background: 'radial-gradient(60% 60% at 50% 50%, hsl(160 84% 45% / .35) 0%, transparent 70%)' }}
      />
    </div>
  )
}

// Pasarela de marcas (marquee infinito)
function BrandMarquee() {
  const brands = [
    'Amazon', 'eBay', 'AliExpress', 'Alibaba', 'SHEIN', 'Walmart', 'Best Buy', 'Target', 'Newegg',
  ]


  const brandData: Record<string, { url: string; slug: string; logo: string }> = {
    Amazon: {
      url: 'https://www.amazon.com',
      slug: 'amazon',
      logo: 'https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/amazon.svg',
    },
    eBay: {
      url: 'https://www.ebay.com',
      slug: 'ebay',
      logo: 'https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/ebay.svg',
    },
    AliExpress: {
      url: 'https://www.aliexpress.com',
      slug: 'aliexpress',
      logo: 'https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/aliexpress.svg',
    },
    Alibaba: {
      url: 'https://www.alibaba.com',
      slug: 'alibabacom',
      logo: 'https://www.svgrepo.com/show/473521/alibaba.svg',
    },
    SHEIN: {
      url: 'https://www.shein.com',
      slug: 'shein',
      logo: 'https://logos-world.net/wp-content/uploads/2023/02/Shein-Logo.png',
    },
    Walmart: {
      url: 'https://www.walmart.com',
      slug: 'walmart',
      logo: 'https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/walmart.svg',
    },
    'Best Buy': {
      url: 'https://www.bestbuy.com',
      slug: 'bestbuy',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/c/c4/Best_Buy_logo_2018.svg',
    },
    Target: {
      url: 'https://www.target.com',
      slug: 'target',
      logo: 'https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/target.svg',
    },
    Newegg: {
      url: 'https://www.newegg.com',
      slug: 'newegg',
      logo: 'https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/newegg.svg',
    },
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border bg-white/70 px-0 py-4 shadow-sm">
      <motion.div
        aria-label="Tiendas compatibles"
        className="marquee inline-flex items-center whitespace-nowrap will-change-transform w-max [transform:translate3d(0,0,0)]"
      >
        {/* Grupo A */}
        <div className="flex flex-none items-center gap-3 md:gap-4 pr-2 md:pr-3">
          {brands.map((b, i) => {
            const data = brandData[b]
            return (
              <a
                key={`gA-${i}-${b}`}
                href={data.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white px-4 py-2 shadow ring-1 ring-slate-200 hover:shadow-md w-[110px] sm:w-[130px] md:w-[140px]"
              >
                <img
                  src={data.logo}
                  alt={b}
                  loading="lazy"
                  className="h-5 w-auto md:h-7"
                  onError={(e) => {
                    const el = e.currentTarget as HTMLImageElement
                    el.onerror = null
                    el.src = `https://cdn.simpleicons.org/${brandData[b].slug}`
                  }}
                />
              </a>
            )
          })}
        </div>
        {/* Grupo B (duplicado para loop continuo) */}
        <div className="flex flex-none items-center gap-3 md:gap-4 pl-2 md:pl-3" aria-hidden>
          {brands.map((b, i) => {
            const data = brandData[b]
            return (
              <a
                key={`gB-${i}-${b}`}
                href={data.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white px-4 py-2 shadow ring-1 ring-slate-200 hover:shadow-md w-[110px] sm:w-[130px] md:w-[140px]"
              >
                <img
                  src={data.logo}
                  alt={b}
                  loading="lazy"
                  className="h-5 w-auto md:h-7"
                  onError={(e) => {
                    const el = e.currentTarget as HTMLImageElement
                    el.onerror = null
                    el.src = `https://cdn.simpleicons.org/${brandData[b].slug}`
                  }}
                />
              </a>
            )
          })}
        </div>
      </motion.div>
      <style jsx global>{`
        @keyframes slx-marquee {
          from { transform: translate3d(0,0,0); }
          to { transform: translate3d(-50%,0,0); }
        }
        .marquee { animation: slx-marquee 26s linear infinite; }
      `}</style>
    </div>
  )
}

// Iconos inline (evita dependencias extra)
const IconBox = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="currentColor" d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></svg>
)
const IconBolt = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="currentColor" d="M13 3 4 14h6l-1 7 9-11h-6l1-7Z"/></svg>
)
const IconShield = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="currentColor" d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z"/></svg>
)
const IconGlobe = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5"><path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18c-3 0-5-4-5-8s2-8 5-8 5 4 5 8-2 8-5 8Z"/></svg>
)

const IconSearch = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7" />
    <path d="M21 21l-4.3-4.3" />
  </svg>
)

const IconCheckCircle = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12l2.5 2.5L16 9" />
  </svg>
)

const IconCard = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 10h18" />
  </svg>
)


const IconUser = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Z" />
    <path d="M5 21a7 7 0 0 1 14 0" />
  </svg>
)


function ProcessTimeline() {
  const steps: { title: string; desc: string; Icon: React.FC }[] = [
    {
      title: 'Regístrate gratis',
      desc: 'Completa el formulario en menos de 2 minutos y obtén tu dirección internacional SE LOGÍSTICA al instante.',
      Icon: IconUser,
    },
    {
      title: 'Compra donde quieras',
      desc: 'Usa tu dirección SE en Amazon, Shein, eBay, AliExpress, Zara y más.',
      Icon: IconGlobe,
    },
    {
      title: 'Recibimos y enviamos',
      desc: 'Consolidamos y despachamos tus paquetes de forma segura y rastreable.',
      Icon: IconBox,
    },
  ]
  const listRef = useRef<HTMLUListElement | null>(null)
  const { scrollYProgress: tlProgress } = useScroll({ target: listRef, offset: ["start 0.9", "end 0.2"] })

  return (
    <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger}>
      <div className="grid gap-8 md:grid-cols-2 md:items-start">
        {/* Columna izquierda: timeline */}
        <div className="order-2 md:order-1">
          <ul ref={listRef} className="relative mt-0 space-y-6 md:space-y-8">
            <span
              aria-hidden
              className="pointer-events-none absolute left-[34px] top-6 bottom-6 border-l border-dashed border-slate-200"
            />
            <motion.span
              aria-hidden
              className="pointer-events-none absolute left-[34px] top-6 bottom-6 origin-top border-l border-brand"
              style={{ scaleY: tlProgress }}
            />

            {steps.map(({ title, desc, Icon }, idx) => (
              <motion.li
                key={idx}
                variants={fadeUp}
                whileHover={{ y: -2 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                className="group relative flex items-start gap-4 pl-16"
              >
                <motion.span
                  className="absolute left-3 top-0 grid h-11 w-11 place-items-center rounded-full bg-white text-slate-800 ring-1 ring-slate-200 shadow-sm"
                  initial={{ scale: 0.9, opacity: 0, y: 6 }}
                  whileInView={{ scale: 1, opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.05 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, ease: cubicBezier(0.2, 0.8, 0.2, 1) }}
                >
                  <Icon />
                </motion.span>
                <div>
                  <h4 className="font-semibold text-slate-900">{title}</h4>
                  <p className="mt-1 text-sm text-slate-600">{desc}</p>
                </div>
              </motion.li>
            ))}

            {/* Destacado final */}
            <motion.li
              variants={fadeUp}
              whileHover={{ y: -2 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="group relative flex items-start gap-4 pl-16 rounded-xl bg-amber-50 p-4 ring-1 ring-amber-200 shadow-sm"
            >
              <motion.span
                className="absolute left-3 top-4 grid h-11 w-11 place-items-center rounded-full bg-amber-100 text-amber-900 ring-1 ring-amber-200"
                initial={{ scale: 0.9, opacity: 0, y: 6 }}
                whileInView={{ scale: 1, opacity: 1, y: 0 }}
                whileHover={{ scale: 1.05 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, ease: cubicBezier(0.2, 0.8, 0.2, 1) }}
              >
                <IconUser />
              </motion.span>
              <div>
                <h4 className="font-semibold text-amber-900">Entrega y seguimiento</h4>
                <p className="mt-1 text-sm text-amber-800/90">
                  Te mantenemos al tanto del avance de tus paquetes desde la recepción hasta la entrega en Costa Rica.
                  Si surge algún ajuste logístico, te avisamos oportunamente.
                </p>
              </div>
            </motion.li>
          </ul>
        </div>

        {/* Columna derecha: título y copy */}
        <div className="order-1 md:order-2">
          <motion.span variants={fadeUp} className="text-xs font-medium uppercase tracking-wider text-slate-800">Operación punta a punta</motion.span>
          <motion.h2 variants={fadeUp} className="mt-2 text-3xl md:text-4xl lg:text-5xl font-semibold leading-tight text-slate-900">
            Simplifica tus pedidos, desde la búsqueda hasta la entrega
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-3 max-w-prose text-slate-600">
            Un flujo claro para traer tus compras desde EE. UU.: recibimos, consolidamos y entregamos en Costa Rica.
            Te mantenemos informado en cada etapa.
          </motion.p>
        </div>
      </div>
    </motion.div>
  )
}

// Card con hover 3D
function FeatureCard({ title, desc, Icon }: { title: string; desc: string; Icon: React.FC }) {
  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -6, rotateX: 2, rotateY: -2 }}
      transition={{ type: 'spring', stiffness: 250, damping: 18 }}
      className="group relative flex min-h-[160px] flex-col justify-between rounded-2xl bg-white p-6 md:p-7 ring-1 ring-slate-200 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg hover:ring-brand/40"
    >
      <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-brand/0 via-brand/0 to-brand/5 opacity-0 transition-opacity group-hover:opacity-100" />

      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-slate-900 ring-1 ring-slate-300/60">
          <Icon />
        </div>
        <h3 className="text-lg font-semibold tracking-tight text-slate-900">{title}</h3>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-700">{desc}</p>
    </motion.div>
  )
}

// KPI chip
// function Stat({ value, label }: { value: string; label: string }) {
//   return (
//     <motion.div variants={fadeUp} className="card px-4 py-3 text-center">
//       <div className="text-3xl font-bold tracking-tight text-white">{value}</div>
//       <div className="text-sm text-white/90">{label}</div>
//     </motion.div>
//   )
// }

export default function Page() {
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    return () => {
      document.documentElement.style.scrollBehavior = '';
    };
  }, []);

  const heroRef = useRef<HTMLElement | null>(null)
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] })
  const blobY1 = useTransform(heroProgress, [0, 1], [0, 40])
  const blobY2 = useTransform(heroProgress, [0, 1], [0, -30])
  const blobR1 = useTransform(heroProgress, [0, 1], [0, 6])
  const blobR2 = useTransform(heroProgress, [0, 1], [0, -4])

  return (
    <div>
      <Navbar />
      {/* HERO */}
      <section ref={heroRef} className="relative h-[100svh] overflow-hidden bg-slate-950">
        {/* Fallback visual (si no carga la imagen) */}
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120rem_60rem_at_50%_-10%,rgba(2,6,23,1)_0%,rgba(2,6,23,.85)_35%,transparent_70%)]" />
        {/* Imagen de fondo */}
        <img
          src="https://i.postimg.cc/zGxNDtmb/Selogisticabg.jpg"
          alt=""
          loading="eager"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <motion.div
          className="absolute inset-0 z-10 bg-black/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, ease: cubicBezier(0.16, 1, 0.3, 1) }}
        />
        <FloatingBlobs y1={blobY1} y2={blobY2} r1={blobR1} r2={blobR2} />
        <div className="relative h-full flex items-center justify-center px-4 md:px-6">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger} className="z-10 flex flex-col items-center justify-center text-center text-white">
            <motion.h1
              variants={titleStagger}
              className="font-extrabold tracking-tight font-[Canva Sans] leading-[0.9] text-balance text-[clamp(40px,10vw,160px)]"
            >
              {Array.from(TITLE_TEXT).map((ch, i) => (
                <motion.span
                  key={i}
                  variants={letterVariant}
                  className="inline-block will-change-transform"
                >
                  {ch === " " ? "\u00A0" : ch}
                </motion.span>
              ))}
            </motion.h1>
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "66%", opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.2, ease: cubicBezier(0.2, 0.8, 0.2, 1) }}
              className="mt-4 h-[2px] bg-gradient-to-r from-white/0 via-white/70 to-white/0"
            />

            <motion.p
              variants={subtitleStagger}
              className="mt-3 flex flex-wrap justify-center gap-x-2 font-[Canva Sans] text-balance leading-tight text-[clamp(16px,3.2vw,40px)]"
            >
              {SUBTITLE_TEXT.split(" ").map((w, i) => (
                <motion.span
                  key={i}
                  variants={wordVariant}
                  className="inline-block will-change-transform"
                >
                  {w}
                </motion.span>
              ))}
            </motion.p>

            {/* Botones CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8, ease: cubicBezier(0.2, 0.8, 0.2, 1) }}
              className="mt-8 flex flex-col sm:flex-row gap-4 items-center justify-center"
            >
              <a
                href="/register"
                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-full transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-lg"
              >
                Crear Casillero
              </a>
              <a
                href="/login"
                className="px-8 py-4 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white font-bold rounded-full border-2 border-white/30 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-lg"
              >
                Iniciar Sesión
              </a>
            </motion.div>
          </motion.div>

        </div>

        {/* CTA sticky */}
        <div className="absolute inset-x-0 bottom-4 z-40 mx-auto flex max-w-3xl justify-center px-4">
          <motion.a
            href="#beneficios"
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
            className="bg-white/20 p-3 rounded-full inline-flex items-center justify-center"
            aria-label="Scroll down"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </motion.a>
        </div>
        {/* Fade out del hero hacia fondo negro */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 md:h-24 bg-gradient-to-b from-transparent to-black"
        />
      </section>

      {/* BENEFICIOS */}
      <section id="beneficios" className="section">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger}>
          <motion.h2
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.6 }}
            variants={titleStagger}
            className="text-center text-2xl md:text-3xl font-semibold tracking-tight text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]"
          >
            {Array.from('DE LA TIENDA A TU PUERTA').map((ch, i) => (
              <motion.span key={i} variants={letterVariant} className="inline-block will-change-transform">
                {ch === ' ' ? '\u00A0' : ch}
              </motion.span>
            ))}
          </motion.h2>
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            whileInView={{ width: 200, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: cubicBezier(0.2, 0.8, 0.2, 1) }}
            className="mx-auto mt-2 h-[2px] bg-gradient-to-r from-transparent via-brand/70 to-transparent"
          />
          <motion.div variants={fadeUp} className="mt-4 mb-12 md:mb-16">
            <BrandMarquee />
          </motion.div>
        </motion.div>
      </section>

      {/* PROCESO */}
      <section id="proceso" className="border-y bg-white py-16">
        <div className="section py-0 px-6">
          <ProcessTimeline />
        </div>
      </section>


      {/* ¿POR QUÉ ELEGIR? */}
      <section id="tarifas" className="relative overflow-hidden bg-gradient-to-b from-white to-slate-50 py-20">
        <div className="section">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger} aria-labelledby="why-title">
            {/* Encabezado */}
            <motion.div variants={fadeUp} className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white">
                <IconCheckCircle />
                Beneficios clave
              </span>
              <h2 id="why-title" className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
                ¿Por qué elegir SE LOGÍSTICA?
              </h2>
              <p className="mt-2 text-slate-600">
                Más que un casillero: control, transparencia y soporte humano cuando lo necesitas.
              </p>
            </motion.div>

            {/* Lista de beneficios */}
            <motion.ul variants={fadeUp} role="list" className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { t: 'Casilleros gratuitos', d: 'Dirección internacional sin costo de apertura ni mensualidades.', I: IconUser },
                { t: 'Envíos seguros y rastreables', d: 'Tracking en tiempo real y soporte proactivo.', I: IconShield },
                { t: 'Consolidación sin costo', d: 'Ahorra en flete agrupando compras en un solo envío.', I: IconBox },
                { t: 'Tarifas competitivas', d: 'Modelo transparente, sin sorpresas al pagar.', I: IconCard },
                { t: 'Atención por WhatsApp', d: 'Respuesta ágil por WhatsApp con soporte humano.', I: IconBolt },
                { t: 'Control total', d: 'Fotos de recepción, peso y estado antes de despachar.', I: IconCheckCircle },
              ].map((x) => (
                <li key={x.t} className="focus-within:outline-none">
                  <FeatureCard title={x.t} desc={x.d} Icon={x.I} />
                </li>
              ))}
            </motion.ul>

            {/* Barra de confianza */}
            <motion.div
              variants={fadeUp}
              className="mt-10 rounded-2xl border border-slate-200 bg-white/90 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-white/70"
            >
              <ul role="list" className="grid grid-cols-1 md:grid-cols-3 divide-y divide-slate-200 md:divide-y-0 md:divide-x">
                <li className="p-4 md:p-5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    <span className="text-slate-700"><IconShield /></span>
                    <span className="font-medium text-slate-800">Soporte humano</span>
                    <span className="hidden md:inline text-slate-300">•</span>
                    <span className="text-slate-500">Respuesta en horario laboral</span>
                  </div>
                </li>
                <li className="p-4 md:p-5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    <span className="text-slate-700"><IconSearch /></span>
                    <span className="font-medium text-slate-800">Tracking visible</span>
                    <span className="hidden md:inline text-slate-300">•</span>
                    <span className="text-slate-500">Actualizaciones en tiempo real</span>
                  </div>
                </li>
                <li className="p-4 md:p-5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    <span className="text-slate-700"><IconCard /></span>
                    <span className="font-medium text-slate-800">Transparencia de precios</span>
                    <span className="hidden md:inline text-slate-300">•</span>
                    <span className="text-slate-500">Sin sorpresas al pagar</span>
                  </div>
                </li>
              </ul>
            </motion.div>
          </motion.div>
        </div>

        {/* Patrón decorativo ligero, no bloqueante */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -bottom-24 h-64 bg-[radial-gradient(120rem_12rem_at_50%_0%,rgba(2,6,23,0.06),transparent)]" />
      </section>

      {/* FOOTER CTA */}
      <section id="empezar" className="relative overflow-hidden bg-white">
        {/* Radial tint + subtle grid — light theme */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(80rem_30rem_at_80%_-20%,rgba(2,6,23,.06),transparent)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(64rem_32rem_at_70%_120%,#000_40%,transparent)] bg-[linear-gradient(to_right,rgba(2,6,23,.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(2,6,23,.05)_1px,transparent_1px)] bg-[size:24px_24px]" />

        <div className="section relative py-16 md:py-20">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger} className="grid items-center gap-10 md:grid-cols-2">
            {/* Copy principal */}
            <div>
              <motion.span variants={fadeUp} className="inline-flex items-center gap-2 rounded-full bg-slate-900/5 px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                Listos para empezar
              </motion.span>
              <motion.h3 variants={fadeUp} className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight text-slate-900">
                Mueve tus compras sin fricción
              </motion.h3>
              <motion.p variants={fadeUp} className="mt-2 max-w-prose text-slate-600">
                Sin mínimos: desde una compra personal hasta cargas recurrentes para tu negocio.
              </motion.p>
              <motion.ul variants={fadeUp} className="mt-6 grid gap-2 text-sm text-slate-700">
                <li className="inline-flex items-center gap-2"><IconCheckCircle /> Casillero gratuito y activación inmediata</li>
                <li className="inline-flex items-center gap-2"><IconShield /> Envíos asegurados y rastreables</li>
                <li className="inline-flex items-center gap-2"><IconCard /> Tarifas claras, sin sorpresas</li>
              </motion.ul>
            </div>

            {/* Tarjeta de acción */}
            <motion.div variants={fadeUp} className="relative rounded-2xl bg-white p-6 ring-1 ring-slate-200 shadow-sm">
              <div className="space-y-4">
                <a
                  href="/register"
                  aria-label="Ir a crear casillero"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 font-medium text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Z" />
                    <path d="M5 21a7 7 0 0 1 14 0" />
                  </svg>
                  Crear casillero
                </a>


                <p id="cta-note" className="text-center text-xs text-slate-500">
                  Respuesta en horario laboral. Soporte humano.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative border-t bg-white">
        {/* Sutil halo superior */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-12 h-24 bg-[radial-gradient(80rem_10rem_at_50%_0%,rgba(2,6,23,.06),transparent)]" />

        <div className="section relative py-8 md:py-10">
          <div className="grid gap-6 md:grid-cols-1">
            {/* Marca + valor */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-3">
                <img src="/logosl.png" alt="SE LOGÍSTICA" className="h-8 w-auto" loading="lazy" />
                <span className="text-base font-semibold text-slate-900">SE LOGÍSTICA</span>
              </div>
              <p className="mt-2 max-w-md text-sm text-slate-600">
                Tu dirección en EE. UU. para compras personales y envíos comerciales con seguimiento y soporte humano.
              </p>
              <p className="mt-1 text-xs text-slate-500">Horario: Lun–Vie 8 AM – 6 PM</p>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-4">
            <a
              href="https://www.kontec.digital"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Desarrollado por KONTEC"
              className="mx-auto flex w-fit items-center justify-center gap-2 text-xs text-slate-500 hover:text-slate-900 whitespace-nowrap"
            >
              <img
                src="https://www.kontec.digital/logo.png"
                alt="KONTEC"
                className="h-4 md:h-5 w-auto"
                loading="lazy"
              />
              <span className="font-medium">Desarrollado por KONTEC</span>
            </a>
          </div>
        </div>
      </footer>

      {/* Cookie Banner */}
      <CookieBanner />
    </div>
  )
}
