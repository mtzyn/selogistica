'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'

export default function CookieBanner() {
  const [showBanner, setShowBanner] = useState(false)

  useEffect(() => {
    // Verificar si el usuario ya aceptó las cookies
    const cookiesAccepted = localStorage.getItem('cookiesAccepted')
    if (!cookiesAccepted) {
      // Pequeño delay para mejor UX
      setTimeout(() => setShowBanner(true), 1000)
    }
  }, [])

  const handleAccept = () => {
    localStorage.setItem('cookiesAccepted', 'true')
    setShowBanner(false)
  }

  const handleReject = () => {
    // No cerrar el banner, solo no aceptar
    // El usuario debe aceptar o salir del sitio
  }

  return (
    <AnimatePresence>
      {showBanner && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-md z-[60]"
          />

          {/* Banner */}
          <motion.div
            initial={{ y: 100, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 100, opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-0 left-0 right-0 z-[70] p-4 md:p-6"
          >
            <div className="max-w-4xl mx-auto">
              <div className="relative bg-gradient-to-br from-white via-white to-blue-50 rounded-3xl shadow-2xl border-2 border-slate-200/80 p-6 md:p-8 overflow-hidden">
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-purple-500/10 to-pink-500/10 rounded-full blur-2xl -ml-12 -mb-12" />

                <div className="relative z-10">
                  <div className="flex flex-col lg:flex-row items-start lg:items-center gap-6">
                    {/* Icon & Content */}
                    <div className="flex-1">
                      <div className="flex items-start gap-4 mb-3">
                        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/30">
                          <svg className="h-7 w-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="text-xl md:text-2xl font-black text-slate-900 mb-2">🍪 Cookies y Privacidad</h3>
                          <p className="text-sm md:text-base text-slate-700 leading-relaxed">
                            Utilizamos cookies esenciales para el funcionamiento del sitio y cookies analíticas para mejorar tu experiencia.
                            Al continuar navegando, aceptas nuestro uso de cookies.
                          </p>
                          <div className="flex flex-wrap items-center gap-3 mt-3">
                            <Link
                              href="/terminos"
                              className="text-xs md:text-sm font-semibold text-blue-600 hover:text-blue-700 underline decoration-2 underline-offset-2 transition-colors"
                            >
                              Términos y Condiciones
                            </Link>
                            <span className="text-slate-300">•</span>
                            <Link
                              href="/privacidad"
                              className="text-xs md:text-sm font-semibold text-blue-600 hover:text-blue-700 underline decoration-2 underline-offset-2 transition-colors"
                            >
                              Política de Privacidad
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleReject}
                        className="px-6 py-3 bg-white hover:bg-slate-50 border-2 border-slate-300 text-slate-700 font-bold rounded-xl transition-all shadow-sm"
                      >
                        Rechazar
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05, boxShadow: "0 20px 25px -5px rgba(59, 130, 246, 0.3)" }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleAccept}
                        className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/30"
                      >
                        Aceptar Cookies
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
