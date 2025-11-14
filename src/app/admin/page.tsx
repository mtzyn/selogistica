'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  FaEnvelope,
  FaLock,
  FaUser,
  FaEye,
  FaEyeSlash,
  FaCheckCircle,
  FaTimesCircle,
  FaSpinner
} from 'react-icons/fa'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 },
  },
}

export default function AdminLoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showPopup, setShowPopup] = useState(false)
  const [popupConfig, setPopupConfig] = useState<{
    type: 'success' | 'error'
    title: string
    message: string
  }>({ type: 'error', title: '', message: '' })

  const showErrorPopup = (title: string, message: string) => {
    setPopupConfig({
      type: 'error',
      title,
      message
    })
    setShowPopup(true)
  }

  const showSuccessPopup = (title: string, message: string) => {
    setPopupConfig({
      type: 'success',
      title,
      message
    })
    setShowPopup(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simular delay de autenticación
    setTimeout(() => {
      // Verificar credenciales
      if (formData.email === 'administrador@selogistica.shop' && formData.password === '1nfoSelogistica.') {
        // Guardar token de autenticación en localStorage
        localStorage.setItem('admin_authenticated', 'true')
        localStorage.setItem('admin_session', JSON.stringify({
          email: formData.email,
          timestamp: Date.now()
        }))

        // Configurar cookie para el middleware
        document.cookie = 'admin_authenticated=true; path=/; max-age=86400' // 24 horas

        showSuccessPopup(
          '¡Bienvenido!',
          'Autenticación exitosa. Redirigiendo al panel de administración...'
        )

        // Redirigir después de 2 segundos
        setTimeout(() => {
          router.push('/admin/dashboard')
        }, 2000)
      } else {
        showErrorPopup(
          'Credenciales incorrectas',
          'El correo electrónico o la contraseña son incorrectos. Por favor, inténtalo nuevamente.'
        )
      }
      setIsLoading(false)
    }, 1500)
  }

  const closePopup = () => {
    setShowPopup(false)
  }

  // Componente de popup personalizado
  const renderPopup = () => (
    <div className={`fixed inset-0 bg-black backdrop-blur-sm flex items-center justify-center z-50 p-4 ${showPopup ? '' : 'hidden'}`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
      >
        {/* Header del popup */}
        <div className={`p-6 ${
          popupConfig.type === 'success' ? 'bg-gradient-to-r from-green-500 to-green-600' :
          'bg-gradient-to-r from-red-500 to-red-600'
        } text-white text-center`}>
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center">
            {popupConfig.type === 'success' && <FaCheckCircle className="w-8 h-8" />}
            {popupConfig.type === 'error' && <FaTimesCircle className="w-8 h-8" />}
          </div>
          <h3 className="text-xl font-bold">{popupConfig.title}</h3>
        </div>

        {/* Contenido del popup */}
        <div className="p-6">
          <p className="text-gray-700 text-center mb-6 leading-relaxed">
            {popupConfig.message}
          </p>

          <div className="flex justify-center">
            <button
              onClick={closePopup}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                popupConfig.type === 'success' ? 'bg-green-500 hover:bg-green-600 text-white' :
                'bg-red-500 hover:bg-red-600 text-white'
              }`}
            >
              Aceptar
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-20 h-20 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <FaUser className="w-10 h-10 text-white" />
          </motion.div>
          <h1 className="text-3xl font-bold text-white mb-2">Panel de Administración</h1>
          <p className="text-blue-200">SE Logística - Centro de Comunicaciones</p>
        </div>

        {/* Formulario de login */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl border border-white/20 p-8"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Campo de email */}
            <div>
              <label className="block text-white font-medium mb-2 text-sm">
                Correo Electrónico
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FaEnvelope className="h-5 w-5 text-white/60" />
                </div>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur-sm border border-white/30 rounded-xl focus:ring-2 focus:ring-white/50 focus:border-transparent placeholder-white/60 text-white transition-all duration-200"
                  placeholder="Ingresa tu correo"
                  required
                />
              </div>
            </div>

            {/* Campo de contraseña */}
            <div>
              <label className="block text-white font-medium mb-2 text-sm">
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FaLock className="h-5 w-5 text-white/60" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-12 pr-12 py-4 bg-white/10 backdrop-blur-sm border border-white/30 rounded-xl focus:ring-2 focus:ring-white/50 focus:border-transparent placeholder-white/60 text-white transition-all duration-200"
                  placeholder="Ingresa tu contraseña"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-white/60 hover:text-white transition-colors duration-200"
                >
                  {showPassword ? <FaEyeSlash className="h-5 w-5" /> : <FaEye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Botón de login */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center justify-center gap-3 ${
                isLoading ? 'opacity-75 cursor-not-allowed' : ''
              }`}
            >
              {isLoading && <FaSpinner className="w-5 h-5 animate-spin" />}
              {isLoading ? 'Autenticando...' : 'Iniciar Sesión'}
            </button>
          </form>

          {/* Footer del formulario */}
          <div className="mt-6 pt-6 border-t border-white/20">
            <div className="text-center">
              <p className="text-white/80 text-sm">
                Acceso restringido solo para administradores
              </p>
              <div className="mt-3 flex items-center justify-center gap-2 text-white/60 text-xs">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Sistema seguro</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Información adicional */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center"
        >
          <p className="text-blue-200 text-sm">
            © 2025 SE Logística. Todos los derechos reservados.
          </p>
        </motion.div>
      </motion.div>

      {/* Popup personalizado */}
      {renderPopup()}
    </div>
  )
}