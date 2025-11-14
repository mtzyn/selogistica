'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface LoginData {
  email: string
  cedula: string
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
}

const stagger = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08 },
  },
}

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<LoginData>({
    email: '',
    cedula: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showVerification, setShowVerification] = useState(false)
  const [verificationCode, setVerificationCode] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [sendingCode, setSendingCode] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        // Mostrar modal de verificación
        setShowVerification(true)
        setError(null)
      } else {
        setError(data.error || 'Error al iniciar sesión. Verifica tus datos.')
      }
    } catch (err) {
      console.error('Error:', err)
      setError('Error de conexión. Por favor intenta nuevamente.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyCode = async () => {
    if (!verificationCode || verificationCode.length !== 6) {
      setError('Por favor ingresa un código de 6 dígitos')
      return
    }

    setVerifying(true)
    setError(null)

    try {
      const response = await fetch('/api/auth/login-verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          cedula: formData.cedula,
          code: verificationCode
        }),
      })

      const data = await response.json()

      if (response.ok) {
        // Redirigir al dashboard
        router.push('/dashboard')
      } else {
        setError(data.error || 'Código inválido o expirado')
      }
    } catch (err) {
      console.error('Error:', err)
      setError('Error de conexión. Por favor intenta nuevamente.')
    } finally {
      setVerifying(false)
    }
  }

  const handleResendCode = async () => {
    setSendingCode(true)
    setError(null)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setError(null)
      } else {
        const data = await response.json()
        setError(data.error || 'Error al reenviar código')
      }
    } catch (err) {
      console.error('Error:', err)
      setError('Error de conexión')
    } finally {
      setSendingCode(false)
    }
  }

  return (
    <section className="relative min-h-screen overflow-hidden bg-white">
      {/* Mobile Layout */}
      <div className="lg:hidden">
        <div className="min-h-screen flex flex-col bg-slate-50">
          {/* Header con gradiente */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4 pt-6 pb-8 relative overflow-hidden"
          >
            <Link href="/" className="relative inline-flex items-center gap-2 text-white/80 mb-6">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Volver
            </Link>

            <div className="relative">
              <h1 className="text-2xl font-bold text-white mb-1">¡Hola de nuevo!</h1>
              <p className="text-white/70 text-sm">Inicia sesión para continuar</p>
            </div>
          </motion.div>

          {/* Form Container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="px-4 py-6 flex-1"
          >
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email */}
                <div className="group">
                  <label htmlFor="mobile-email" className="block text-sm font-semibold text-slate-700 mb-2">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    id="mobile-email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                    placeholder="tu@email.com"
                  />
                </div>

                {/* Cédula */}
                <div className="group">
                  <label htmlFor="mobile-cedula" className="block text-sm font-semibold text-slate-700 mb-2">
                    Cédula de identidad
                  </label>
                  <input
                    type="text"
                    id="mobile-cedula"
                    name="cedula"
                    required
                    value={formData.cedula}
                    onChange={handleChange}
                    className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                    placeholder="1-2345-6789"
                  />
                </div>

                {/* Error message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="rounded-xl p-3 bg-red-50 border border-red-200"
                  >
                    <p className="text-sm text-red-700">{error}</p>
                  </motion.div>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-semibold hover:bg-slate-800 disabled:opacity-50 transition-colors"
                >
                  {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
                </button>

                {/* Divider */}
                <div className="relative py-3">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-white px-3 text-slate-500">¿No tienes cuenta?</span>
                  </div>
                </div>

                {/* Register link */}
                <Link
                  href="/register"
                  className="block w-full text-center py-3 text-slate-700 font-medium hover:text-slate-900 transition-colors"
                >
                  Crear mi casillero gratis
                </Link>
              </form>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden lg:block section relative py-12 md:py-16">
        {/* Back button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Volver al inicio
          </Link>
        </motion.div>

        <div className="grid lg:grid-cols-5 gap-6 lg:gap-12 items-start">
          {/* Left column: Info */}
          <motion.div
            initial="hidden"
            animate="show"
            variants={stagger}
            className="lg:col-span-2 space-y-6"
          >
            <motion.div variants={fadeUp}>
              <span className="inline-flex items-center gap-1.5 lg:gap-2 rounded-full bg-slate-900 px-2.5 lg:px-3 py-1 lg:py-1.5 text-xs font-semibold text-white mb-3 lg:mb-4">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Acceso seguro
              </span>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                Bienvenido de vuelta
              </h1>
              <p className="mt-3 lg:mt-4 text-base lg:text-lg text-slate-600 leading-relaxed">
                Ingresa a tu cuenta para gestionar tus paquetes y consultar el estado de tus envíos.
              </p>
            </motion.div>

            {/* Benefits */}
            <motion.div variants={fadeUp} className="space-y-3 lg:space-y-4 pt-3 lg:pt-4">
              {[
                { icon: '📦', title: 'Rastrea tus paquetes', desc: 'Consulta el estado en tiempo real' },
                { icon: '📍', title: 'Tu casillero', desc: 'Accede a la información de tu dirección en EE.UU.' },
                { icon: '📊', title: 'Historial completo', desc: 'Revisa todos tus envíos anteriores' },
                { icon: '💬', title: 'Soporte directo', desc: 'Comunícate fácilmente con nosotros' },
              ].map((benefit, i) => (
                <motion.div
                  key={i}
                  variants={fadeUp}
                  className="flex items-start gap-3 p-4 rounded-xl bg-white/80 backdrop-blur-sm ring-1 ring-slate-200/60 shadow-sm hover:shadow-md transition-shadow"
                >
                  <span className="text-xl lg:text-2xl flex-shrink-0">{benefit.icon}</span>
                  <div>
                    <h3 className="font-semibold text-slate-900 text-sm lg:text-base">{benefit.title}</h3>
                    <p className="text-xs lg:text-sm text-slate-600 mt-0.5">{benefit.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Trust badges */}
            <motion.div variants={fadeUp} className="pt-4 lg:pt-6 border-t border-slate-200">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 text-xs lg:text-sm text-slate-600">
                <div className="flex items-center gap-1.5">
                  <svg className="h-4 lg:h-5 w-4 lg:w-5 text-green-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="font-medium">Conexión segura</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <svg className="h-4 lg:h-5 w-4 lg:w-5 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="font-medium">Datos protegidos</span>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Right column: Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-3"
          >
            <div className="rounded-2xl lg:rounded-3xl bg-white p-6 md:p-8 lg:p-10 ring-1 ring-slate-200 shadow-xl lg:shadow-2xl shadow-slate-200/50">
              <div className="mb-5 lg:mb-6">
                <h2 className="text-xl lg:text-2xl font-bold text-slate-900">Inicia sesión</h2>
                <p className="mt-1 text-xs lg:text-sm text-slate-600">Ingresa tus credenciales para continuar</p>
              </div>
              <form onSubmit={handleSubmit} className="space-y-5 lg:space-y-6">
                {/* Email */}
                <div className="group">
                  <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">
                    Correo electrónico
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                    placeholder="tu@email.com"
                  />
                </div>

                {/* Cédula */}
                <div className="group">
                  <label htmlFor="cedula" className="block text-sm font-semibold text-slate-700 mb-2">
                    Cédula de identidad
                  </label>
                  <input
                    type="text"
                    id="cedula"
                    name="cedula"
                    required
                    value={formData.cedula}
                    onChange={handleChange}
                    className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                    placeholder="1-2345-6789"
                  />
                </div>

                {/* Error message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="rounded-2xl p-4 bg-gradient-to-br from-red-50 to-rose-50 border-2 border-red-200"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 rounded-full p-1 bg-red-100">
                        <svg className="h-5 w-5 text-red-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </div>
                      <p className="text-sm font-medium leading-relaxed text-red-900">
                        {error}
                      </p>
                    </div>
                  </motion.div>
                )}

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group relative w-full overflow-hidden rounded-xl lg:rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 px-6 lg:px-8 py-3.5 lg:py-4 font-semibold text-sm lg:text-base text-white shadow-lg shadow-slate-900/25 hover:shadow-xl hover:shadow-slate-900/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span className="relative z-10 inline-flex items-center justify-center gap-2">
                    {loading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Iniciando sesión...
                      </>
                    ) : (
                      <>
                        Iniciar sesión
                        <svg className="h-5 w-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                      </>
                    )}
                  </span>
                </button>

                {/* Divider */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="bg-white px-4 text-slate-500">¿No tienes cuenta?</span>
                  </div>
                </div>

                {/* Register link */}
                <Link
                  href="/register"
                  className="block w-full text-center rounded-2xl border-2 border-slate-200 px-8 py-3.5 font-semibold text-slate-900 hover:bg-slate-50 hover:border-slate-300 transition-all"
                >
                  Crear mi casillero gratis
                </Link>
              </form>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Modal de Verificación */}
      {showVerification && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-8"
          >
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Verifica tu correo</h3>
              <p className="text-slate-600 text-sm">
                Hemos enviado un código de 6 dígitos a<br />
                <span className="font-semibold text-slate-900">{formData.email}</span>
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Código de verificación
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-center text-2xl font-bold tracking-widest text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                  placeholder="000000"
                  autoFocus
                />
              </div>

              {error && (
                <div className="p-4 rounded-xl bg-red-50 text-red-800 border border-red-200">
                  <p className="text-sm font-medium">{error}</p>
                </div>
              )}

              <button
                onClick={handleVerifyCode}
                disabled={verifying || verificationCode.length !== 6}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-slate-300 disabled:to-slate-400 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none disabled:cursor-not-allowed"
              >
                {verifying ? 'Verificando...' : 'Verificar código'}
              </button>

              <div className="flex items-center justify-between text-sm">
                <button
                  onClick={handleResendCode}
                  disabled={sendingCode}
                  className="text-blue-600 hover:text-blue-700 font-medium disabled:text-slate-400"
                >
                  {sendingCode ? 'Enviando...' : 'Reenviar código'}
                </button>
                <button
                  onClick={() => {
                    setShowVerification(false)
                    setVerificationCode('')
                    setError(null)
                  }}
                  className="text-slate-600 hover:text-slate-700 font-medium"
                >
                  Cancelar
                </button>
              </div>

              <p className="text-xs text-slate-500 text-center mt-4">
                El código expira en 10 minutos
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  )
}
