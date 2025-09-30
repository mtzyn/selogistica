'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'

interface FormData {
  nombre: string
  apellidos: string
  email: string
  telefono: string
  cedula: string
  direccion: string
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 },
  },
}

export default function RegistroCasillero() {
  const [formData, setFormData] = useState<FormData>({
    nombre: '',
    apellidos: '',
    email: '',
    telefono: '',
    cedula: '',
    direccion: ''
  })
  const [loading, setLoading] = useState(false)
  const [mensaje, setMensaje] = useState<{ tipo: 'success' | 'error', texto: string } | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMensaje(null)

    try {
      const response = await fetch('/api/clientes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre: `${formData.nombre} ${formData.apellidos}`,
          email: formData.email,
          telefono: formData.telefono,
          cedula: formData.cedula,
          direccion: formData.direccion,
          segmento: 'cliente_nuevo'
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setMensaje({
          tipo: 'success',
          texto: '¡Registro exitoso! Te contactaremos pronto con la información de tu casillero.'
        })
        setFormData({
          nombre: '',
          apellidos: '',
          email: '',
          telefono: '',
          cedula: '',
          direccion: ''
        })
      } else {
        setMensaje({
          tipo: 'error',
          texto: data.error || 'Error al procesar el registro. Intenta nuevamente.'
        })
      }
    } catch (error) {
      console.error('Error:', error)
      setMensaje({
        tipo: 'error',
        texto: 'Error de conexión. Por favor intenta nuevamente.'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="registro" className="relative overflow-hidden bg-gradient-to-b from-slate-50 to-white py-16 md:py-20">
      <div className="section relative">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.1 } }
          }}
          className="mx-auto max-w-4xl"
        >
          {/* Header */}
          <motion.div variants={fadeUp} className="text-center mb-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white mb-3">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Z" />
                <path d="M5 21a7 7 0 0 1 14 0" />
              </svg>
              Registro gratuito
            </span>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900">
              Crea tu casillero internacional
            </h2>
            <p className="mt-3 text-slate-600">
              Completa el formulario y obtén tu dirección en Estados Unidos en minutos
            </p>
          </motion.div>

          {/* Formulario */}
          <motion.div
            variants={fadeUp}
            className="rounded-2xl bg-white p-6 md:p-8 ring-1 ring-slate-200 shadow-lg"
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Grid de campos */}
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="nombre" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    id="nombre"
                    name="nombre"
                    required
                    value={formData.nombre}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition"
                    placeholder="Juan"
                  />
                </div>

                <div>
                  <label htmlFor="apellidos" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Apellidos *
                  </label>
                  <input
                    type="text"
                    id="apellidos"
                    name="apellidos"
                    required
                    value={formData.apellidos}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition"
                    placeholder="Pérez González"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition"
                    placeholder="juan@ejemplo.com"
                  />
                </div>

                <div>
                  <label htmlFor="telefono" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Teléfono *
                  </label>
                  <input
                    type="tel"
                    id="telefono"
                    name="telefono"
                    required
                    value={formData.telefono}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition"
                    placeholder="+506 1234 5678"
                  />
                </div>

                <div>
                  <label htmlFor="cedula" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Cédula *
                  </label>
                  <input
                    type="text"
                    id="cedula"
                    name="cedula"
                    required
                    value={formData.cedula}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition"
                    placeholder="1-2345-6789"
                  />
                </div>
              </div>

              {/* Dirección completa */}
              <div>
                <label htmlFor="direccion" className="block text-sm font-medium text-slate-700 mb-1.5">
                  Dirección de entrega en Costa Rica *
                </label>
                <textarea
                  id="direccion"
                  name="direccion"
                  required
                  rows={3}
                  value={formData.direccion}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 transition resize-none"
                  placeholder="Dirección completa donde deseas recibir tus paquetes"
                />
              </div>

              {/* Mensaje de estado */}
              {mensaje && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-lg p-4 ${
                    mensaje.tipo === 'success'
                      ? 'bg-green-50 border border-green-200 text-green-800'
                      : 'bg-red-50 border border-red-200 text-red-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {mensaje.tipo === 'success' ? (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                    <p className="text-sm font-medium">{mensaje.texto}</p>
                  </div>
                </motion.div>
              )}

              {/* Botón de envío */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-slate-900 px-6 py-3.5 font-medium text-white hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:opacity-60 disabled:cursor-not-allowed transition"
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Procesando...
                  </span>
                ) : (
                  'Crear mi casillero gratis'
                )}
              </button>

              <p className="text-center text-xs text-slate-500">
                * Todos los campos son obligatorios. Al registrarte, aceptas nuestros términos y condiciones.
              </p>
            </form>
          </motion.div>

          {/* Beneficios destacados */}
          <motion.div
            variants={fadeUp}
            className="mt-8 grid gap-4 md:grid-cols-3 text-center"
          >
            <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-700 mb-2">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h4 className="font-semibold text-slate-900 text-sm">100% Gratis</h4>
              <p className="text-xs text-slate-600 mt-1">Sin costos de apertura ni mensualidades</p>
            </div>

            <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-700 mb-2">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h4 className="font-semibold text-slate-900 text-sm">Activación inmediata</h4>
              <p className="text-xs text-slate-600 mt-1">Recibe tu dirección en minutos</p>
            </div>

            <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-purple-700 mb-2">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h4 className="font-semibold text-slate-900 text-sm">Envíos seguros</h4>
              <p className="text-xs text-slate-600 mt-1">Seguimiento en tiempo real</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}