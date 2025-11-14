'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'

interface Cliente {
  id: string
  nombre: string
  email: string
  telefono: string
  cedula: string
  direccion: string
  segmento: string
  codigoCasillero?: string
}

interface Paquete {
  _id: string
  trackingNumber: string
  carrier: string
  descripcion: string
  estado: string
  ubicacion: string
  fechaEstimadaEntrega: string
  ultimaActualizacion: string
  peso?: string
  eventos?: Array<{
    fecha: string
    descripcion: string
    ubicacion: string
  }>
}

interface Factura {
  _id: string
  numero: string
  fecha: string
  monto: number
  estado: 'pagada' | 'pendiente' | 'vencida'
  descripcion: string
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as any },
  },
}

const stagger = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08 },
  },
}

const scaleIn = {
  hidden: { scale: 0.95, opacity: 0 },
  show: {
    scale: 1,
    opacity: 1,
    transition: { duration: 0.3 }
  },
  exit: {
    scale: 0.95,
    opacity: 0,
    transition: { duration: 0.2 }
  }
}

export default function DashboardPage() {
  const router = useRouter()
  const [cliente, setCliente] = useState<Cliente | null>(null)
  const [paquetes, setPaquetes] = useState<Paquete[]>([])
  const [facturas, setFacturas] = useState<Factura[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddTracking, setShowAddTracking] = useState(false)
  const [trackingNumber, setTrackingNumber] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [addingPackage, setAddingPackage] = useState(false)
  const [expandedEvents, setExpandedEvents] = useState<Record<string, boolean>>({})
  const [notification, setNotification] = useState<{
    show: boolean
    type: 'success' | 'error'
    message: string
  }>({ show: false, type: 'success', message: '' })
  const [confirmDialog, setConfirmDialog] = useState<{
    show: boolean
    message: string
    onConfirm: () => void
  }>({ show: false, message: '', onConfirm: () => {} })

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ show: true, type, message })
    setTimeout(() => {
      setNotification({ show: false, type, message: '' })
    }, 3000)
  }

  const showConfirm = (message: string, onConfirm: () => void) => {
    setConfirmDialog({ show: true, message, onConfirm })
  }

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch('/api/auth/me')
        if (response.ok) {
          const data = await response.json()
          setCliente(data.cliente)
          loadPaquetes()
          loadFacturas()
        } else {
          router.push('/login')
        }
      } catch (error) {
        console.error('Error:', error)
        router.push('/login')
      } finally {
        setLoading(false)
      }
    }

    checkSession()
  }, [router])

  const loadPaquetes = async () => {
    try {
      const response = await fetch('/api/paquetes')
      if (response.ok) {
        const data = await response.json()
        setPaquetes(data)
      }
    } catch (error) {
      console.error('Error cargando paquetes:', error)
    }
  }

  const loadFacturas = async () => {
    try {
      const response = await fetch('/api/facturas')
      if (response.ok) {
        const data = await response.json()
        setFacturas(data)
      }
    } catch (error) {
      console.error('Error cargando facturas:', error)
    }
  }

  const handleDeleteTracking = async (paqueteId: string) => {
    showConfirm('¿Estás seguro de eliminar este tracking?', async () => {
      try {
        const response = await fetch(`/api/paquetes/${paqueteId}`, {
          method: 'DELETE'
        })

        if (response.ok) {
          showNotification('success', 'Tracking eliminado exitosamente')
          loadPaquetes()
        } else {
          showNotification('error', 'Error al eliminar el tracking')
        }
      } catch (error) {
        console.error('Error eliminando paquete:', error)
        showNotification('error', 'Error al eliminar el tracking')
      }
      setConfirmDialog({ show: false, message: '', onConfirm: () => {} })
    })
  }

  const handleAddTracking = async (e: React.FormEvent) => {
    e.preventDefault()
    setAddingPackage(true)

    try {
      const response = await fetch('/api/paquetes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackingNumber, descripcion })
      })

      if (response.ok) {
        showNotification('success', 'Paquete agregado exitosamente')
        setTrackingNumber('')
        setDescripcion('')
        setShowAddTracking(false)
        loadPaquetes()
      } else {
        showNotification('error', 'Error al agregar paquete')
      }
    } catch (error) {
      console.error('Error:', error)
      showNotification('error', 'Error al agregar paquete')
    } finally {
      setAddingPackage(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/')
    } catch (error) {
      console.error('Error al cerrar sesión:', error)
    }
  }

  const getEstadoColor = (estado: string) => {
    const colors = {
      'en_transito': 'bg-blue-500',
      'entregado': 'bg-green-500',
      'pendiente': 'bg-yellow-500',
      'default': 'bg-slate-500'
    }
    return colors[estado as keyof typeof colors] || colors.default
  }

  const getEstadoIcon = (estado: string) => {
    if (estado === 'entregado') {
      return (
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      )
    }
    return (
      <svg className="h-5 w-5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="relative">
            <div className="h-16 w-16 rounded-full border-4 border-slate-200"></div>
            <div className="absolute inset-0 h-16 w-16 rounded-full border-4 border-t-blue-600 border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
          </div>
          <span className="text-slate-600 font-medium">Cargando tu dashboard...</span>
        </motion.div>
      </div>
    )
  }

  if (!cliente) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header con glassmorphism */}
      <header className="border-b border-white/20 bg-white/70 backdrop-blur-xl sticky top-0 z-50 shadow-sm">
        <div className="section py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-lg"
              >
                {cliente.nombre.charAt(0).toUpperCase()}
              </motion.div>
              <div>
                <h2 className="font-bold text-slate-900">{cliente.nombre}</h2>
                <p className="text-sm text-slate-600">{cliente.email}</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-white/80 transition-all backdrop-blur-sm border border-slate-200/50"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Cerrar sesión
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="section py-8 md:py-12">
        <motion.div
          initial="hidden"
          animate="show"
          variants={stagger}
          className="space-y-8"
        >
          {/* Welcome con gradiente */}
          <motion.div variants={fadeUp} className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 md:p-12 text-white shadow-2xl">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00em0wLTEwYzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0IDEuNzkgNCA0IDQgNC0xLjc5IDQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>
            <div className="relative z-10">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-4xl md:text-5xl font-black mb-3"
              >
                ¡Hola, {cliente.nombre.split(' ')[0]}! 👋
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-blue-100 text-lg"
              >
                Bienvenido a tu portal logístico
              </motion.p>
            </div>
            <div className="absolute -right-10 -bottom-10 opacity-20">
              <svg className="h-48 w-48" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </motion.div>

          {/* Stats Cards mejoradas */}
          <div className="grid gap-6 md:grid-cols-3">
            <motion.div variants={fadeUp} whileHover={{ y: -4 }} className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg border border-slate-100/50 backdrop-blur-sm">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-blue-500/10"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-slate-900">Casillero</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Estado:</span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse"></span>
                      Activo
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">ID:</span>
                    <span className="font-mono font-bold text-slate-900">{cliente.codigoCasillero || cliente.id.slice(-6).toUpperCase()}</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div variants={fadeUp} whileHover={{ y: -4 }} className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg border border-slate-100/50">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-purple-500/10"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shadow-lg">
                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-slate-900">Paquetes</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Total:</span>
                    <span className="font-bold text-2xl text-purple-600">{paquetes.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">En tránsito:</span>
                    <span className="font-bold text-slate-900">{paquetes.filter(p => p.estado === 'en_transito').length}</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div variants={fadeUp} whileHover={{ y: -4 }} className="relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg border border-slate-100/50">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 h-24 w-24 rounded-full bg-amber-500/10"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg">
                    <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-slate-900">Tipo</h3>
                </div>
                <div className="text-sm">
                  <span className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-100 to-amber-50 px-4 py-2 text-amber-800 font-bold border border-amber-200">
                    {cliente.segmento === 'cliente_nuevo' && 'Nuevo'}
                    {cliente.segmento === 'regular' && 'Regular'}
                    {cliente.segmento === 'empresarial' && 'Empresarial'}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Opciones Útiles - Diseño Mejorado */}
          <div className="grid gap-6 md:grid-cols-3">
            {/* Dirección de Casillero */}
            <motion.div
              variants={fadeUp}
              whileHover={{ y: -4 }}
              className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-500 to-blue-600 p-8 text-white shadow-2xl"
            >
              <div className="absolute top-0 right-0 -mt-10 -mr-10 h-40 w-40 rounded-full bg-white/10"></div>
              <div className="absolute bottom-0 left-0 -mb-10 -ml-10 h-40 w-40 rounded-full bg-white/5"></div>

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-black">Mi Casillero USA</h3>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                    <p className="text-xs text-blue-100 mb-2 font-medium">Envía tus compras a:</p>
                    <div className="space-y-1">
                      <p className="text-lg">SUPER ENTREGAS</p>
                      <p className="font-mono text-sm bg-white/20 inline-block px-3 py-1 rounded-lg">{cliente.codigoCasillero || `SE${cliente.id.slice(-6).toUpperCase()}`}</p>
                      <p className="text-base">{cliente.nombre}</p>
                      <p className="text-sm font-medium mt-2">10171 NW 58th St UNIT 10</p>
                      <p className="text-sm font-medium">Doral, FL 33178</p>
                      <p className="text-sm font-medium">Estados Unidos</p>
                    </div>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    const direccion = `SUPER ENTREGAS\n${cliente.codigoCasillero || `SE${cliente.id.slice(-6).toUpperCase()}`}\n${cliente.nombre}\n10171 NW 58th St UNIT 10\nDoral, FL 33178\nEstados Unidos`
                    navigator.clipboard.writeText(direccion)
                    showNotification('success', 'Dirección copiada al portapapeles')
                  }}
                  className="w-full rounded-xl bg-white px-6 py-3.5 text-sm font-black text-blue-600 hover:bg-blue-50 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Copiar Dirección
                </motion.button>
              </div>
            </motion.div>

            {/* Facturas */}
            <motion.div
              variants={fadeUp}
              whileHover={{ y: -4 }}
              className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 to-green-600 p-8 text-white shadow-2xl"
            >
              <div className="absolute top-0 right-0 -mt-10 -mr-10 h-40 w-40 rounded-full bg-white/10"></div>
              <div className="absolute bottom-0 left-0 -mb-10 -ml-10 h-40 w-40 rounded-full bg-white/5"></div>

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-black">Mis Facturas</h3>
                </div>

                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 mb-6">
                  {facturas.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="h-20 w-20 rounded-full bg-white/20 flex items-center justify-center mb-4 mx-auto">
                        <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <p className="text-lg font-bold mb-1">Sin facturas</p>
                      <p className="text-sm text-green-100">Tus facturas aparecerán aquí</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {facturas.slice(0, 3).map((factura) => (
                        <div key={factura._id} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex-1">
                              <p className="font-bold text-sm">Factura #{factura.numero}</p>
                              <p className="text-xs text-green-100 mt-1">{factura.descripcion}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-black text-lg">₡{factura.monto.toFixed(2)}</p>
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                factura.estado === 'pagada' ? 'bg-green-500/30 text-green-100' :
                                factura.estado === 'pendiente' ? 'bg-yellow-500/30 text-yellow-100' :
                                'bg-red-500/30 text-red-100'
                              }`}>
                                {factura.estado.charAt(0).toUpperCase() + factura.estado.slice(1)}
                              </span>
                            </div>
                          </div>
                          {factura.estado === 'pendiente' && (
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => {
                                const mensaje = `Hola, quiero pagar la factura #${factura.numero} por un monto de ₡${factura.monto.toFixed(2)}`
                                const mensajeCodificado = encodeURIComponent(mensaje)
                                window.open(`https://wa.me/50661246667?text=${mensajeCodificado}`, '_blank')
                              }}
                              className="w-full mt-2 px-4 py-2 bg-white hover:bg-green-50 text-green-700 rounded-lg font-bold text-xs transition-all"
                            >
                              Pagar por WhatsApp
                            </motion.button>
                          )}
                        </div>
                      ))}
                      {facturas.length > 3 && (
                        <p className="text-center text-sm text-green-100 mt-2">
                          +{facturas.length - 3} más
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.push('/facturas')}
                  className="w-full rounded-xl bg-white px-6 py-3.5 text-sm font-black text-green-600 hover:bg-green-50 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  Ver Facturas
                </motion.button>
              </div>
            </motion.div>

            {/* Soporte */}
            <motion.div
              variants={fadeUp}
              whileHover={{ y: -4 }}
              className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-500 to-purple-600 p-8 text-white shadow-2xl"
            >
              <div className="absolute top-0 right-0 -mt-10 -mr-10 h-40 w-40 rounded-full bg-white/10"></div>
              <div className="absolute bottom-0 left-0 -mb-10 -ml-10 h-40 w-40 rounded-full bg-white/5"></div>

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-black">Soporte 24/7</h3>
                </div>

                <p className="text-sm text-purple-100 mb-4 font-medium">Estamos aquí para ayudarte:</p>

                <div className="space-y-3 mb-4">
                  <motion.a
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    href="https://wa.me/50661246667"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 rounded-2xl bg-white/15 backdrop-blur-sm hover:bg-white/25 transition-all border border-white/20"
                  >
                    <div className="h-10 w-10 rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0">
                      <svg className="h-6 w-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-sm">WhatsApp</p>
                      <p className="text-xs text-purple-100">Chat en vivo</p>
                    </div>
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </motion.a>

                  <motion.a
                    whileHover={{ scale: 1.02, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    href="tel:+50661246667"
                    className="flex items-center gap-3 p-4 rounded-2xl bg-white/15 backdrop-blur-sm hover:bg-white/25 transition-all border border-white/20"
                  >
                    <div className="h-10 w-10 rounded-xl bg-blue-500 flex items-center justify-center flex-shrink-0">
                      <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-sm">Teléfono</p>
                      <p className="text-xs text-purple-100">+506 6124-6667</p>
                    </div>
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </motion.a>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Tracking de Paquetes - Rediseñado */}
          <motion.div variants={fadeUp} className="rounded-3xl bg-white p-6 md:p-8 shadow-xl border border-slate-100/50">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-black text-slate-900">Mis Envíos</h2>
                <p className="text-sm text-slate-600 mt-1">Rastrea tus paquetes en tiempo real</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAddTracking(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-bold text-white hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/30"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Nuevo Tracking
              </motion.button>
            </div>

            {/* Modal mejorado */}
            <AnimatePresence>
              {showAddTracking && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                  onClick={() => setShowAddTracking(false)}
                >
                  <motion.div
                    variants={scaleIn}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    onClick={(e) => e.stopPropagation()}
                    className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl"
                  >
                    <h3 className="text-2xl font-black text-slate-900 mb-6">Nuevo Tracking</h3>
                    <form onSubmit={handleAddTracking} className="space-y-5">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Número de Tracking</label>
                        <input
                          type="text"
                          value={trackingNumber}
                          onChange={(e) => setTrackingNumber(e.target.value)}
                          className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                          placeholder="GFUS01009826630976"
                          required
                        />
                        <p className="text-xs text-slate-500 mt-2">Soportamos: Amazon, UPS, FedEx, USPS, DHL, GFS Express</p>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Descripción (opcional)</label>
                        <input
                          type="text"
                          value={descripcion}
                          onChange={(e) => setDescripcion(e.target.value)}
                          className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                          placeholder="iPhone 15 Pro Max"
                        />
                      </div>
                      <div className="flex gap-3 pt-2">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="button"
                          onClick={() => setShowAddTracking(false)}
                          className="flex-1 rounded-xl border-2 border-slate-200 px-4 py-3 font-bold text-slate-700 hover:bg-slate-50 transition-all"
                        >
                          Cancelar
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          disabled={addingPackage}
                          className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 font-bold text-white hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 shadow-lg"
                        >
                          {addingPackage ? 'Agregando...' : 'Agregar'}
                        </motion.button>
                      </div>
                    </form>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Lista de Paquetes renovada */}
            {paquetes.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-16"
              >
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mx-auto mb-4">
                  <svg className="h-10 w-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <p className="text-slate-600 font-medium text-lg">No tienes paquetes registrados</p>
                <p className="text-sm text-slate-500 mt-2">Agrega un número de tracking para comenzar</p>
              </motion.div>
            ) : (
              <div className="space-y-4">
                {paquetes.map((paquete, index) => (
                  <motion.div
                    key={paquete._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -2 }}
                    className="group relative overflow-hidden rounded-2xl border-2 border-slate-200 bg-gradient-to-br from-white to-slate-50 p-6 hover:border-blue-300 hover:shadow-xl transition-all"
                  >
                    <div className="absolute top-0 right-0 h-32 w-32 bg-gradient-to-br from-blue-500/5 to-purple-500/5 rounded-full -mr-16 -mt-16"></div>

                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 px-3 py-1 text-xs font-bold text-white shadow-md">
                              {paquete.carrier}
                            </span>
                            <span className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold text-white shadow-md ${
                              paquete.estado === 'entregado' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                              'bg-gradient-to-r from-amber-500 to-orange-500'
                            }`}>
                              {getEstadoIcon(paquete.estado)}
                              {paquete.estado === 'entregado' ? 'Enviado a Costa Rica' : paquete.estado.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-lg font-mono font-bold text-slate-900">{paquete.trackingNumber}</p>
                          {paquete.descripcion && (
                            <p className="text-sm text-slate-600 mt-1 font-medium">{paquete.descripcion}</p>
                          )}
                        </div>
                        <div className="flex gap-2 ml-3">
                          <motion.a
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            href={`https://www.google.com/search?q=track+${paquete.trackingNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 hover:bg-blue-50 rounded-xl transition-colors group"
                          >
                            <svg className="h-5 w-5 text-slate-400 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                          </motion.a>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleDeleteTracking(paquete._id)}
                            className="p-2 hover:bg-red-50 rounded-xl transition-colors group"
                            title="Eliminar tracking"
                          >
                            <svg className="h-5 w-5 text-slate-400 group-hover:text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </motion.button>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-600 mb-4 bg-slate-50 rounded-lg p-3 flex-wrap">
                        <div className="flex items-center gap-2">
                          <svg className="h-4 w-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span className="font-medium">{paquete.ubicacion}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <svg className="h-4 w-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{new Date(paquete.ultimaActualizacion).toLocaleDateString('es-ES')}</span>
                        </div>
                      </div>

                      {/* Timeline renovado */}
                      {paquete.eventos && paquete.eventos.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-slate-200">
                          <p className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse"></span>
                            Historial de Tracking
                          </p>
                          <div className="space-y-3 pl-1">
                            {(expandedEvents[paquete._id] ? paquete.eventos : paquete.eventos.slice(0, 5)).map((evento, idx) => {
                              const traducir = (texto: string) => {
                                return texto
                                  .replace(/Delivered/gi, 'Enviado a Costa Rica')
                                  .replace(/Shipped/gi, 'Enviado')
                                  .replace(/Arrived at/gi, 'Llegó a')
                                  .replace(/Departed/gi, 'Salió de')
                                  .replace(/Delivery Station/gi, 'Centro de distribución')
                                  .replace(/Regional Hub/gi, 'Centro regional')
                                  .replace(/Shipping Label Created/gi, 'Etiqueta de envío creada')
                                  .replace(/In Transit/gi, 'En tránsito')
                                  .replace(/Out for Delivery/gi, 'En ruta de entrega')
                                  .replace(/Package received/gi, 'Paquete recibido')
                              }
                              return (
                                <motion.div
                                  key={idx}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: idx * 0.05 }}
                                  className="flex gap-3 relative"
                                >
                                  <div className="flex-shrink-0 relative">
                                    <div className={`w-3 h-3 mt-1 rounded-full ${idx === 0 ? 'bg-blue-500 ring-4 ring-blue-100' : 'bg-slate-300'}`}></div>
                                    {idx < (expandedEvents[paquete._id] ? (paquete.eventos?.length ?? 0) - 1 : Math.min(4, (paquete.eventos?.length ?? 0) - 1)) && (
                                      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-0.5 h-full bg-slate-200"></div>
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0 pb-4">
                                    <p className="text-sm font-bold text-slate-900">{traducir(evento.descripcion)}</p>
                                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                      </svg>
                                      {evento.ubicacion}
                                      <span className="mx-1">•</span>
                                      {new Date(evento.fecha).toLocaleString('es-ES', {
                                        day: '2-digit',
                                        month: 'short',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                      })}
                                    </p>
                                  </div>
                                </motion.div>
                              )
                            })}
                          </div>
                          {paquete.eventos.length > 5 && (
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => setExpandedEvents(prev => ({
                                ...prev,
                                [paquete._id]: !prev[paquete._id]
                              }))}
                              className="mt-4 w-full text-sm text-blue-600 hover:text-blue-800 font-bold flex items-center justify-center gap-2 py-2 rounded-lg hover:bg-blue-50 transition-all"
                            >
                              {expandedEvents[paquete._id] ? (
                                <>
                                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
                                  </svg>
                                  Ver menos eventos
                                </>
                              ) : (
                                <>
                                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                  </svg>
                                  Ver {paquete.eventos.length - 5} eventos más
                                </>
                              )}
                            </motion.button>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Soporte mejorado */}
          <motion.div variants={fadeUp} className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-8 md:p-10 text-white shadow-2xl">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0YzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0IDEuNzkgNCA0IDQgNC0xLjc5IDQtNHptMC0xMGMwLTIuMjEtMS43OS00LTQtNHMtNCAxLjc5LTQgNCAxLjc5IDQgNCA0IDQtMS43OSA0LTR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-40"></div>
            <div className="relative z-10">
              <h2 className="text-2xl font-black mb-3">¿Necesitas ayuda?</h2>
              <p className="text-slate-300 mb-6 max-w-2xl">
                Nuestro equipo está disponible 24/7 para asistirte con tus envíos y responder cualquier duda.
              </p>
              <motion.a
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href="https://wa.me/50661246667"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 rounded-xl bg-white px-8 py-4 font-black text-slate-900 hover:bg-slate-100 transition-all shadow-xl"
              >
                <svg className="h-6 w-6 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
                Contactar Soporte WhatsApp
              </motion.a>
            </div>
          </motion.div>
        </motion.div>
      </main>

      {/* Notification Popup */}
      {notification.show && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className="fixed top-4 right-4 z-50"
        >
          <div className={`rounded-xl shadow-2xl p-4 flex items-center gap-3 ${
            notification.type === 'success'
              ? 'bg-green-500 text-white'
              : 'bg-red-500 text-white'
          }`}>
            {notification.type === 'success' ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
            <p className="font-bold">{notification.message}</p>
          </div>
        </motion.div>
      )}

      {/* Confirm Dialog */}
      {confirmDialog.show && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 m-4"
          >
            <h3 className="text-xl font-black text-slate-900 mb-4">Confirmar acción</h3>
            <p className="text-slate-600 mb-6">{confirmDialog.message}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDialog({ show: false, message: '', onConfirm: () => {} })}
                className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => confirmDialog.onConfirm()}
                className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors"
              >
                Eliminar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
