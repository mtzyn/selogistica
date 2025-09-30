'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  FaSearch,
  FaTimes,
  FaCheck,
  FaEnvelope,
  FaChartBar,
  FaUser,
  FaBuilding,
  FaUserPlus,
  FaQuestionCircle,
  FaCheckCircle,
  FaTimesCircle,
  FaSearchPlus,
  FaEdit,
  FaExclamationTriangle,
  FaInfoCircle,
  FaSpinner,
  FaPaperclip,
  FaImage,
  FaTrash
} from 'react-icons/fa'

interface Cliente {
  _id?: string
  nombre: string
  email: string
  activo: boolean
  fechaRegistro: Date
  segmento?: 'empresarial' | 'regular' | 'cliente_nuevo'
}

interface Boletin {
  _id?: string
  asunto: string
  cuerpo: string
  fechaCreacion: Date
  fechaEnvio?: Date
  estado: 'borrador' | 'enviado' | 'programado'
  destinatarios: string[]
  adjuntos?: string[] // URLs de las fotos adjuntas
  // Nuevos campos de programación
  envioInmediato?: boolean
  fechaProgramada?: Date
  repeticion?: {
    tipo: 'una_vez' | 'diario' | 'semanal' | 'mensual'
    cantidad?: number
    ejecutadas?: number
  }
  metricas?: {
    enviados: number
    rebotes: number
  }
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 },
  },
}

export default function AdminBoletinPage() {
  const router = useRouter()
  const [activeSection, setActiveSection] = useState<'correos' | 'boletines' | 'metricas'>('correos')
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [boletines, setBoletines] = useState<Boletin[]>([])

  // Estados para gestión de correos
  const [showClienteForm, setShowClienteForm] = useState(false)
  const [editandoCliente, setEditandoCliente] = useState<Cliente | null>(null)
  const [clienteFormData, setClienteFormData] = useState<Cliente>({
    nombre: '',
    email: '',
    activo: true,
    fechaRegistro: new Date(),
    segmento: 'cliente_nuevo'
  })

  // Estados para creación de boletines
  const [showBoletinForm, setShowBoletinForm] = useState(false)
  const [editandoBoletin, setEditandoBoletin] = useState<Boletin | null>(null)
  const [boletinFormData, setBoletinFormData] = useState<Boletin>({
    asunto: '',
    cuerpo: '',
    fechaCreacion: new Date(),
    estado: 'borrador',
    destinatarios: [],
    adjuntos: [],
    envioInmediato: true,
    fechaProgramada: new Date(),
    repeticion: {
      tipo: 'una_vez',
      cantidad: 1,
      ejecutadas: 0
    }
  })

  // Estados para selección de clientes específicos
  const [showClientSelector, setShowClientSelector] = useState(false)
  const [selectedSpecificClients, setSelectedSpecificClients] = useState<string[]>([])

  // Estados para adjuntos de fotos
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  // Estados para popups
  const [showPopup, setShowPopup] = useState(false)
  const [popupConfig, setPopupConfig] = useState<{
    type: 'success' | 'error' | 'warning' | 'info'
    title: string
    message: string
    onConfirm?: () => void
    onCancel?: () => void
    showCancel?: boolean
  }>({ type: 'info', title: '', message: '' })

  // Estados de carga
  const [isLoadingSend, setIsLoadingSend] = useState(false)
  const [isLoadingCreate, setIsLoadingCreate] = useState(false)
  const [loadingBoletinId, setLoadingBoletinId] = useState<string | null>(null)

  useEffect(() => {
    // Verificar autenticación al cargar la página
    const isAuthenticated = localStorage.getItem('admin_authenticated')
    if (!isAuthenticated || isAuthenticated !== 'true') {
      router.push('/admin')
      return
    }

    // Configurar cookie para el middleware
    document.cookie = 'admin_authenticated=true; path=/; max-age=86400' // 24 horas

    cargarClientes()
    cargarBoletines()
  }, [router])

  // Función para mostrar popup de loading
  const showLoadingPopup = (title: string, message: string) => {
    setPopupConfig({
      type: 'info',
      title,
      message,
      showCancel: false
    })
    setShowPopup(true)
  }

  // Funciones para popups
  const showSuccessPopup = (title: string, message: string, onConfirm?: () => void) => {
    setPopupConfig({
      type: 'success',
      title,
      message,
      onConfirm,
      showCancel: false
    })
    setShowPopup(true)
  }

  const showErrorPopup = (title: string, message: string) => {
    setPopupConfig({
      type: 'error',
      title,
      message,
      showCancel: false
    })
    setShowPopup(true)
  }

  const showConfirmPopup = (title: string, message: string, onConfirm: () => void) => {
    setPopupConfig({
      type: 'warning',
      title,
      message,
      onConfirm,
      onCancel: () => setShowPopup(false),
      showCancel: true
    })
    setShowPopup(true)
  }

  const closePopup = () => {
    setShowPopup(false)
    if (popupConfig.onCancel) {
      popupConfig.onCancel()
    }
  }

  const cargarClientes = async () => {
    try {
      const response = await fetch('/api/clientes/all')
      if (response.ok) {
        const data = await response.json()
        setClientes(data)
      }
    } catch (error) {
      console.error('Error cargando clientes:', error)
    }
  }

  const cargarBoletines = async () => {
    try {
      const response = await fetch('/api/boletines')
      if (response.ok) {
        const data = await response.json()
        setBoletines(data)
      }
    } catch (error) {
      console.error('Error cargando boletines:', error)
    }
  }

  // Funciones para gestión de clientes
  const guardarCliente = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const url = editandoCliente ? `/api/clientes/${editandoCliente._id}` : '/api/clientes'
      const method = editandoCliente ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(clienteFormData),
      })

      if (response.ok) {
        cargarClientes()
        resetClienteForm()
        setShowClienteForm(false)
      }
    } catch (error) {
      console.error('Error guardando cliente:', error)
    }
  }

  const eliminarCliente = async (id: string) => {
    showConfirmPopup(
      'Eliminar Cliente',
      '¿Estás seguro de que deseas eliminar este cliente? Esta acción no se puede deshacer.',
      async () => {
        try {
          const response = await fetch(`/api/clientes/${id}`, {
            method: 'DELETE',
          })

          if (response.ok) {
            cargarClientes()
            showSuccessPopup(
              'Cliente eliminado',
              'El cliente ha sido eliminado exitosamente.'
            )
          } else {
            showErrorPopup(
              'Error al eliminar',
              'No se pudo eliminar el cliente. Inténtalo nuevamente.'
            )
          }
        } catch (error) {
          console.error('Error eliminando cliente:', error)
          showErrorPopup(
            'Error inesperado',
            'Ocurrió un error inesperado al eliminar el cliente.'
          )
        }
      }
    )
  }

  const editarCliente = (cliente: Cliente) => {
    setEditandoCliente(cliente)
    setClienteFormData(cliente)
    setShowClienteForm(true)
  }

  const resetClienteForm = () => {
    setClienteFormData({
      nombre: '',
      email: '',
      activo: true,
      fechaRegistro: new Date(),
      segmento: 'cliente_nuevo'
    })
    setEditandoCliente(null)
  }

  // Funciones para gestión de boletines
  const guardarBoletin = async (e: React.FormEvent) => {
    e.preventDefault()

    // Mostrar loading si es envío inmediato
    if (boletinFormData.envioInmediato) {
      setIsLoadingCreate(true)
      showLoadingPopup(
        'Enviando boletín...',
        'Por favor espera mientras se envía el boletín a todos los destinatarios.'
      )
    }

    try {
      const url = editandoBoletin ? `/api/boletines/${editandoBoletin._id}` : '/api/boletines'
      const method = editandoBoletin ? 'PUT' : 'POST'

      // Preparar los destinatarios incluyendo clientes específicos
      let destinatarios = [...boletinFormData.destinatarios]
      if (destinatarios.includes('cliente_especifico')) {
        // Reemplazar 'cliente_especifico' con los IDs de clientes seleccionados
        destinatarios = destinatarios.filter(d => d !== 'cliente_especifico')
        destinatarios.push(...selectedSpecificClients)
      }

      const dataToSend = {
        ...boletinFormData,
        destinatarios
      }

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSend),
      })

      if (response.ok) {
        const responseData = await response.json()

        // Si es envío inmediato, enviar el boletín automaticamente
        if (boletinFormData.envioInmediato && responseData._id) {
          try {
            const envioResponse = await fetch(`/api/boletines/${responseData._id}/enviar`, {
              method: 'POST'
            })

            setIsLoadingCreate(false)

            if (envioResponse.ok) {
              const envioData = await envioResponse.json()
              showSuccessPopup(
                '¡Boletín enviado exitosamente!',
                `Se enviaron ${envioData.estadisticas?.enviados || 0} correos correctamente.`
              )
            } else {
              const errorData = await envioResponse.json()
              showErrorPopup(
                'Error al enviar',
                errorData.error || 'Ocurrió un error al enviar el boletín'
              )
            }
          } catch (envioError) {
            console.error('Error enviando boletín:', envioError)
            setIsLoadingCreate(false)
            showErrorPopup(
              'Error al enviar',
              'Ocurrió un error inesperado al enviar el boletín. Por favor, inténtalo nuevamente.'
            )
          }
        } else if (!boletinFormData.envioInmediato) {
          setIsLoadingCreate(false)
          showSuccessPopup(
            'Boletín programado',
            'El boletín ha sido programado correctamente y se enviará en la fecha y hora especificadas.'
          )
        }

        cargarBoletines()
        resetBoletinForm()
        setShowBoletinForm(false)
      }
    } catch (error) {
      console.error('Error guardando boletín:', error)
      setIsLoadingCreate(false)
      showErrorPopup(
        'Error al guardar',
        'Ocurrió un error al guardar el boletín. Por favor, inténtalo nuevamente.'
      )
    }
  }

  const eliminarBoletin = async (id: string) => {
    showConfirmPopup(
      'Eliminar Boletín',
      '¿Estás seguro de que deseas eliminar este boletín? Esta acción no se puede deshacer.',
      async () => {
        try {
          const response = await fetch(`/api/boletines/${id}`, {
            method: 'DELETE',
          })

          if (response.ok) {
            cargarBoletines()
            showSuccessPopup(
              'Boletín eliminado',
              'El boletín ha sido eliminado exitosamente.'
            )
          } else {
            showErrorPopup(
              'Error al eliminar',
              'No se pudo eliminar el boletín. Inténtalo nuevamente.'
            )
          }
        } catch (error) {
          console.error('Error eliminando boletín:', error)
          showErrorPopup(
            'Error inesperado',
            'Ocurrió un error inesperado al eliminar el boletín.'
          )
        }
      }
    )
  }

  const editarBoletin = (boletin: Boletin) => {
    setEditandoBoletin(boletin)
    setBoletinFormData(boletin)
    setShowBoletinForm(true)
  }

  const resetBoletinForm = () => {
    setBoletinFormData({
      asunto: '',
      cuerpo: '',
      fechaCreacion: new Date(),
      estado: 'borrador',
      destinatarios: [],
      adjuntos: [],
      envioInmediato: true,
      fechaProgramada: new Date(),
      repeticion: {
        tipo: 'una_vez',
        cantidad: 1,
        ejecutadas: 0
      }
    })
    setEditandoBoletin(null)
    setSelectedSpecificClients([])
  }

  // Funciones para selección de clientes específicos
  const toggleClientSelection = (clienteId: string) => {
    setSelectedSpecificClients(prev =>
      prev.includes(clienteId)
        ? prev.filter(id => id !== clienteId)
        : [...prev, clienteId]
    )
  }

  const closeClientSelector = () => {
    setShowClientSelector(false)
    setSearchTerm('')
  }

  // Funciones para manejar adjuntos de fotos
  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    setUploadingPhoto(true)

    try {
      const newAdjuntos: string[] = []

      for (let i = 0; i < files.length; i++) {
        const file = files[i]

        // Validar que sea una imagen
        if (!file.type.startsWith('image/')) {
          showErrorPopup('Error', `El archivo ${file.name} no es una imagen válida`)
          continue
        }

        // Validar tamaño (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
          showErrorPopup('Error', `El archivo ${file.name} es muy grande. Máximo 5MB`)
          continue
        }

        // Convertir a base64 para almacenar temporalmente
        const reader = new FileReader()
        const base64Promise = new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string)
          reader.readAsDataURL(file)
        })

        const base64 = await base64Promise
        newAdjuntos.push(base64)
      }

      if (newAdjuntos.length > 0) {
        setBoletinFormData(prev => ({
          ...prev,
          adjuntos: [...(prev.adjuntos || []), ...newAdjuntos]
        }))
        showSuccessPopup('Éxito', `Se agregaron ${newAdjuntos.length} foto(s) al boletín`)
      }
    } catch {
      showErrorPopup('Error', 'Hubo un problema al subir las fotos')
    } finally {
      setUploadingPhoto(false)
      // Limpiar el input
      event.target.value = ''
    }
  }

  const removePhoto = (index: number) => {
    setBoletinFormData(prev => ({
      ...prev,
      adjuntos: prev.adjuntos?.filter((_, i) => i !== index) || []
    }))
  }

  const filteredClientes = clientes.filter(cliente =>
    cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const enviarBoletin = async (boletinId: string) => {
    showConfirmPopup(
      'Enviar Boletín',
      '¿Estás seguro de enviar este boletín a todos los destinatarios? Una vez enviado no se puede cancelar.',
      async () => {
        // Mostrar loading
        setIsLoadingSend(true)
        setLoadingBoletinId(boletinId)
        showLoadingPopup(
          'Enviando boletín...',
          'Por favor espera mientras se envía el boletín a todos los destinatarios.'
        )

        try {
          const response = await fetch(`/api/boletines/${boletinId}/enviar`, {
            method: 'POST',
          })

          setIsLoadingSend(false)
          setLoadingBoletinId(null)

          if (response.ok) {
            const data = await response.json()
            cargarBoletines()
            showSuccessPopup(
              '¡Boletín enviado!',
              `El boletín se envió exitosamente a ${data.estadisticas?.enviados || 'todos los'} destinatarios.`
            )
          } else {
            const errorData = await response.json()
            showErrorPopup(
              'Error al enviar',
              errorData.error || 'No se pudo enviar el boletín. Inténtalo nuevamente.'
            )
          }
        } catch (error) {
          console.error('Error enviando boletín:', error)
          setIsLoadingSend(false)
          setLoadingBoletinId(null)
          showErrorPopup(
            'Error inesperado',
            'Ocurrió un error inesperado al enviar el boletín.'
          )
        }
      }
    )
  }

  // Render de secciones
  const renderCorreosSection = () => (
    <div className="space-y-8">
      {/* Header de sección */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 lg:gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <FaUser className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">Gestión de Correos</h2>
              <p className="text-gray-600 text-sm sm:text-base lg:text-lg">Administra la base de datos de clientes y sus correos</p>
            </div>
          </div>
          <button
            onClick={() => {
              resetClienteForm()
              setShowClienteForm(true)
            }}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center gap-2"
          >
            <FaUserPlus className="w-5 h-5" />
            Agregar Cliente
          </button>
        </div>
      </div>

      {/* Formulario de clientes */}
      {showClienteForm && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20 p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <FaUser className="w-4 h-4 text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {editandoCliente ? 'Editar Cliente' : 'Nuevo Cliente'}
            </h3>
          </div>

          <form onSubmit={guardarCliente} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-900 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  value={clienteFormData.nombre}
                  onChange={(e) => setClienteFormData({ ...clienteFormData, nombre: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500 text-gray-900 bg-white/80 backdrop-blur-sm shadow-sm transition-all duration-200"
                  required
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-900 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={clienteFormData.email}
                  onChange={(e) => setClienteFormData({ ...clienteFormData, email: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500 text-gray-900 bg-white/80 backdrop-blur-sm shadow-sm transition-all duration-200"
                  required
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-900 mb-1">
                  Segmento
                </label>
                <select
                  value={clienteFormData.segmento}
                  onChange={(e) => setClienteFormData({ ...clienteFormData, segmento: e.target.value as 'empresarial' | 'regular' | 'cliente_nuevo' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500 text-gray-900 bg-white/80 backdrop-blur-sm shadow-sm transition-all duration-200"
                >
                  <option value="">Seleccionar segmento</option>
                  <option value="empresarial">Empresarial</option>
                  <option value="regular">Regular</option>
                  <option value="cliente_nuevo">Cliente Nuevo</option>
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-900 mb-1">
                  Estado
                </label>
                <select
                  value={clienteFormData.activo.toString()}
                  onChange={(e) => setClienteFormData({ ...clienteFormData, activo: e.target.value === 'true' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500 text-gray-900 bg-white/80 backdrop-blur-sm shadow-sm transition-all duration-200"
                >
                  <option value="true">Activo</option>
                  <option value="false">Inactivo</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-medium"
              >
                {editandoCliente ? 'Actualizar' : 'Crear'} Cliente
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowClienteForm(false)
                  resetClienteForm()
                }}
                className="bg-white/80 backdrop-blur-sm border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md transform hover:-translate-y-1 font-medium"
              >
                Cancelar
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Lista de clientes */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <FaUser className="w-4 h-4 text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              Clientes Registrados ({clientes.length})
            </h3>
          </div>

          {clientes.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4 flex justify-center">
                <FaUser />
              </div>
              <p className="text-gray-500 text-lg font-medium">
                No hay clientes registrados aún.
              </p>
              <p className="text-gray-400 text-sm mt-2">Agrega tu primer cliente para comenzar</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Nombre</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Segmento</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Estado</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Fecha Registro</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-900">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {clientes.map((cliente) => (
                    <tr key={cliente._id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">{cliente.nombre}</td>
                      <td className="py-3 px-4 text-gray-900">{cliente.email}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          cliente.segmento === 'empresarial' ? 'bg-purple-100 text-purple-800' :
                          cliente.segmento === 'regular' ? 'bg-blue-100 text-blue-800' :
                          cliente.segmento === 'cliente_nuevo' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-900'
                        }`}>
                          {cliente.segmento === 'cliente_nuevo' ? 'Cliente Nuevo' :
                           cliente.segmento === 'empresarial' ? 'Empresarial' :
                           cliente.segmento === 'regular' ? 'Regular' : 'Sin segmento'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          cliente.activo
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {cliente.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-900">
                        {new Date(cliente.fechaRegistro).toLocaleDateString('es-ES')}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => editarCliente(cliente)}
                            className="text-blue-600 hover:text-blue-800 font-medium text-sm px-3 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => cliente._id && eliminarCliente(cliente._id)}
                            className="text-red-600 hover:text-red-800 font-medium text-sm px-3 py-2 rounded-lg hover:bg-red-50 transition-all duration-200"
                          >
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderBoletinesSection = () => (
    <div className="space-y-8">
      {/* Header de sección */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 lg:gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <FaEdit className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">Creación de Boletines</h2>
              <p className="text-gray-600 text-sm sm:text-base lg:text-lg">Crea y gestiona boletines de correo masivos</p>
            </div>
          </div>
          <button
            onClick={() => {
              resetBoletinForm()
              setShowBoletinForm(true)
            }}
            className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 flex items-center justify-center gap-2 text-sm sm:text-base w-full sm:w-auto"
          >
            <FaEdit className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">Crear Boletín</span>
            <span className="sm:hidden">Crear</span>
          </button>
        </div>
      </div>

      {/* Formulario de boletines */}
      {showBoletinForm && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20 p-4 sm:p-6 lg:p-8"
        >
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <FaEdit className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
            </div>
            <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">
              {editandoBoletin ? 'Editar Boletín' : 'Nuevo Boletín'}
            </h3>
          </div>

          <form onSubmit={guardarBoletin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">
                Asunto del Correo
              </label>
              <input
                type="text"
                value={boletinFormData.asunto}
                onChange={(e) => setBoletinFormData({ ...boletinFormData, asunto: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent placeholder-gray-500 text-gray-900 bg-white/80 backdrop-blur-sm shadow-sm transition-all duration-200"
                placeholder="Ej: Promociones especiales de SE LOGÍSTICA"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-900 mb-1">
                Cuerpo del Correo
              </label>
              <textarea
                value={boletinFormData.cuerpo}
                onChange={(e) => setBoletinFormData({ ...boletinFormData, cuerpo: e.target.value })}
                rows={12}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent placeholder-gray-500 text-gray-900 bg-white/80 backdrop-blur-sm shadow-sm transition-all duration-200"
                placeholder="Estimados clientes, les informamos sobre nuestras nuevas tarifas y servicios..."
                required
              />
            </div>

            {/* Sección de adjuntos solo para clientes específicos */}
            {boletinFormData.destinatarios.includes('cliente_especifico') && (
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                  <FaPaperclip className="inline mr-2" />
                  Adjuntar Fotos (opcional)
                </label>

                {/* Input para subir fotos */}
                <div className="mb-4">
                  <input
                    type="file"
                    id="photo-upload"
                    multiple
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                    disabled={uploadingPhoto}
                  />
                  <label
                    htmlFor="photo-upload"
                    className={`w-full px-4 py-3 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 flex items-center justify-center space-x-3 ${
                      uploadingPhoto
                        ? 'border-gray-300 bg-gray-50 cursor-not-allowed'
                        : 'border-blue-300 bg-blue-50/50 hover:bg-blue-50 hover:border-blue-400'
                    }`}
                  >
                    {uploadingPhoto ? (
                      <>
                        <FaSpinner className="animate-spin text-gray-400" />
                        <span className="text-gray-600">Subiendo fotos...</span>
                      </>
                    ) : (
                      <>
                        <FaImage className="text-blue-500" />
                        <span className="text-blue-700 font-medium">
                          Haz clic para seleccionar fotos o arrastra aquí
                        </span>
                      </>
                    )}
                  </label>
                  <p className="text-xs text-gray-500 mt-1">
                    Formatos soportados: JPG, PNG, GIF. Tamaño máximo: 5MB por foto.
                  </p>
                </div>

                {/* Preview de fotos subidas */}
                {boletinFormData.adjuntos && boletinFormData.adjuntos.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Fotos adjuntas ({boletinFormData.adjuntos.length}):
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                      {boletinFormData.adjuntos.map((photo, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={photo}
                            alt={`Adjunto ${index + 1}`}
                            className="w-full h-20 object-cover rounded-lg border border-gray-200"
                          />
                          <button
                            type="button"
                            onClick={() => removePhoto(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600"
                          >
                            <FaTrash className="text-xs" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-900 mb-1">
                  Opciones de Envío
                </label>
                <div className="space-y-3">
                  <label className="flex items-center space-x-2 sm:space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      name="envioTipo"
                      checked={boletinFormData.envioInmediato}
                      onChange={() => setBoletinFormData({
                        ...boletinFormData,
                        envioInmediato: true,
                        estado: 'borrador'
                      })}
                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300"
                    />
                    <span className="text-gray-900 font-medium text-sm sm:text-base">Enviar Ahora</span>
                  </label>
                  <label className="flex items-center space-x-2 sm:space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      name="envioTipo"
                      checked={!boletinFormData.envioInmediato}
                      onChange={() => setBoletinFormData({
                        ...boletinFormData,
                        envioInmediato: false,
                        estado: 'programado'
                      })}
                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300"
                    />
                    <span className="text-gray-900 font-medium text-sm sm:text-base">Programar Envío</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-900 mb-1">
                  Destinatarios
                </label>
                <select
                  multiple
                  value={boletinFormData.destinatarios}
                  onChange={(e) => setBoletinFormData({
                    ...boletinFormData,
                    destinatarios: Array.from(e.target.selectedOptions, option => option.value)
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent placeholder-gray-500 text-gray-900 bg-white/80 backdrop-blur-sm shadow-sm transition-all duration-200"
                  size={3}
                >
                  <option value="todos">Todos los clientes activos</option>
                  <option value="empresarial">Solo clientes Empresariales</option>
                  <option value="regular">Solo clientes Regular</option>
                  <option value="cliente_nuevo">Solo clientes Nuevos</option>
                  <option value="cliente_especifico">Cliente Específico</option>
                </select>
                <p className="text-xs text-gray-600 mt-1">
                  <span className="hidden sm:inline">Mantén presionado Ctrl/Cmd para seleccionar múltiples opciones</span>
                  <span className="sm:hidden">Toca para seleccionar opciones</span>
                </p>

                {/* Botón para seleccionar clientes específicos */}
                {boletinFormData.destinatarios.includes('cliente_especifico') && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => setShowClientSelector(true)}
                      className="bg-gradient-to-r from-blue-100 to-blue-200 hover:from-blue-200 hover:to-blue-300 text-blue-800 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                    >
                      Seleccionar Clientes ({selectedSpecificClients.length})
                    </button>
                    {selectedSpecificClients.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-gray-700 font-medium">Clientes seleccionados:</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {selectedSpecificClients.map((clienteId) => {
                            const cliente = clientes.find(c => c._id === clienteId)
                            return cliente ? (
                              <span key={clienteId} className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                                {cliente.nombre}
                              </span>
                            ) : null
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Configuración de programación - solo visible cuando se selecciona "Programar Envío" */}
            {boletinFormData.envioInmediato === false && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="border-t border-gray-200 pt-6 space-y-4"
              >
                <h4 className="text-base sm:text-lg font-semibold text-gray-900">Configuración de Programación</h4>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Fecha y hora de envío */}
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-900 mb-1">
                      Fecha y Hora de Envío
                    </label>
                    <input
                      type="datetime-local"
                      value={boletinFormData.fechaProgramada ?
                        new Date(boletinFormData.fechaProgramada).toISOString().slice(0, 16) :
                        new Date().toISOString().slice(0, 16)
                      }
                      onChange={(e) => setBoletinFormData({
                        ...boletinFormData,
                        fechaProgramada: new Date(e.target.value)
                      })}
                      min={new Date().toISOString().slice(0, 16)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900 bg-white/80 backdrop-blur-sm shadow-sm transition-all duration-200"
                    />
                  </div>

                  {/* Tipo de repetición */}
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-900 mb-1">
                      Frecuencia
                    </label>
                    <select
                      value={boletinFormData.repeticion?.tipo || 'una_vez'}
                      onChange={(e) => setBoletinFormData({
                        ...boletinFormData,
                        repeticion: {
                          ...boletinFormData.repeticion!,
                          tipo: e.target.value as 'una_vez' | 'diario' | 'semanal' | 'mensual'
                        }
                      })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900 bg-white/80 backdrop-blur-sm shadow-sm transition-all duration-200"
                    >
                      <option value="una_vez">Una sola vez</option>
                      <option value="diario">Diario</option>
                      <option value="semanal">Semanal</option>
                      <option value="mensual">Mensual</option>
                    </select>
                  </div>
                </div>

                {/* Configuración de repeticiones - solo visible si no es "una_vez" */}
                {boletinFormData.repeticion?.tipo !== 'una_vez' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-900 mb-1">
                        Número de repeticiones
                      </label>
                      <div className="flex items-center space-x-3">
                        <input
                          type="number"
                          min="1"
                          max="100"
                          value={boletinFormData.repeticion?.cantidad || 1}
                          onChange={(e) => setBoletinFormData({
                            ...boletinFormData,
                            repeticion: {
                              ...boletinFormData.repeticion!,
                              cantidad: parseInt(e.target.value) || 1
                            }
                          })}
                          className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900 bg-white/80 backdrop-blur-sm shadow-sm transition-all duration-200"
                        />
                        <span className="text-sm text-gray-600">veces</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Máximo 100 repeticiones
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-900 mb-1">
                        Resumen
                      </label>
                      <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-xl border border-green-200 shadow-sm">
                        <p className="text-sm text-gray-700">
                          Se enviará <strong>{boletinFormData.repeticion?.cantidad || 1}</strong> {boletinFormData.repeticion?.cantidad === 1 ? 'vez' : 'veces'} cada{' '}
                          <strong>
                            {boletinFormData.repeticion?.tipo === 'diario' ? 'día' :
                             boletinFormData.repeticion?.tipo === 'semanal' ? 'semana' :
                             boletinFormData.repeticion?.tipo === 'mensual' ? 'mes' : ''}
                          </strong>
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Comenzando el {boletinFormData.fechaProgramada ?
                            new Date(boletinFormData.fechaProgramada).toLocaleDateString('es-ES', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            }) : 'Fecha no seleccionada'
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={isLoadingCreate}
                className={`bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-4 sm:px-6 py-3 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 font-medium text-sm sm:text-base flex items-center justify-center gap-2 ${
                  isLoadingCreate ? 'opacity-75 cursor-not-allowed' : ''
                }`}
              >
                {isLoadingCreate && (
                  <FaSpinner className="w-4 h-4 animate-spin" />
                )}
                {isLoadingCreate ? (
                  boletinFormData.envioInmediato ? 'Enviando...' : 'Guardando...'
                ) : (
                  `${editandoBoletin ? 'Actualizar' : 'Guardar'} Boletín`
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowBoletinForm(false)
                  resetBoletinForm()
                }}
                className="bg-white/80 backdrop-blur-sm border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 sm:px-6 py-3 rounded-xl transition-all duration-300 shadow-sm hover:shadow-md transform hover:-translate-y-1 font-medium text-sm sm:text-base"
              >
                Cancelar
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Lista de boletines */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <FaEdit className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
            </div>
            <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">
              Boletines Creados ({boletines.length})
            </h3>
          </div>

          {boletines.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4 flex justify-center">
                <FaEdit />
              </div>
              <p className="text-gray-500 text-lg font-medium">
                No hay boletines creados aún.
              </p>
              <p className="text-gray-400 text-sm mt-2">Crea tu primer boletín para comenzar</p>
            </div>
          ) : (
            <div className="space-y-6">
              {boletines.map((boletin) => (
                <div
                  key={boletin._id}
                  className="bg-white/60 backdrop-blur-sm border border-gray-200 rounded-xl p-4 sm:p-6 hover:shadow-lg transition-all duration-300 hover:bg-white/80 hover:border-gray-300"
                >
                  <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-4">
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                        <h4 className="text-base sm:text-lg font-medium text-gray-900">
                          {boletin.asunto}
                        </h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium w-fit ${
                          boletin.estado === 'enviado' ? 'bg-green-100 text-green-800' :
                          boletin.estado === 'programado' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-900'
                        }`}>
                          {boletin.estado}
                        </span>
                      </div>
                      <p className="text-gray-900 mb-2 line-clamp-3 text-sm sm:text-base">{boletin.cuerpo}</p>
                      <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 text-xs sm:text-sm text-gray-900">
                        <span>Creado: {new Date(boletin.fechaCreacion).toLocaleDateString('es-ES')}</span>
                        {boletin.fechaEnvio && (
                          <span>Enviado: {new Date(boletin.fechaEnvio).toLocaleDateString('es-ES')}</span>
                        )}
                        <span>Destinatarios: {boletin.destinatarios.length}</span>
                      </div>
                      {boletin.metricas && (
                        <div className="flex flex-wrap gap-2 sm:gap-4 text-xs sm:text-sm text-gray-900 mt-2">
                          <span className="flex items-center gap-1">
                            <FaEnvelope className="w-3 h-3" />
                            Enviados: {boletin.metricas.enviados}
                          </span>
                          <span className="flex items-center gap-1">
                            <FaExclamationTriangle className="w-3 h-3" />
                            Rebotes: {boletin.metricas.rebotes}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                      {boletin.estado === 'borrador' && (
                        <button
                          onClick={() => boletin._id && enviarBoletin(boletin._id)}
                          disabled={loadingBoletinId === boletin._id}
                          className={`bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm transition-all duration-200 shadow-sm hover:shadow-md transform hover:-translate-y-0.5 flex items-center gap-2 ${
                            loadingBoletinId === boletin._id ? 'opacity-75 cursor-not-allowed' : ''
                          }`}
                        >
                          {loadingBoletinId === boletin._id && (
                            <FaSpinner className="w-3 h-3 animate-spin" />
                          )}
                          {loadingBoletinId === boletin._id ? 'Enviando...' : 'Enviar'}
                        </button>
                      )}
                      <button
                        onClick={() => editarBoletin(boletin)}
                        className="text-blue-600 hover:text-blue-800 font-medium text-xs sm:text-sm px-2 sm:px-3 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => boletin._id && eliminarBoletin(boletin._id)}
                        className="text-red-600 hover:text-red-800 font-medium text-xs sm:text-sm px-2 sm:px-3 py-2 rounded-lg hover:bg-red-50 transition-all duration-200"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderMetricasSection = () => (
    <div className="space-y-8">
      {/* Header de sección */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 rounded-xl flex items-center justify-center">
            <FaChartBar className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">Métricas y Estadísticas</h2>
            <p className="text-gray-600 text-sm sm:text-base lg:text-lg">Analiza el rendimiento de tus campañas de correo</p>
          </div>
        </div>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-4 sm:p-6 hover:shadow-xl transition-all duration-300 hover:bg-white/90">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <FaEnvelope className="text-white w-5 h-5 sm:w-6 sm:h-6" />
              </div>
            </div>
            <div className="ml-3 sm:ml-4">
              <p className="text-xs sm:text-sm font-semibold text-gray-700">Total Enviados</p>
              <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
                {boletines.reduce((acc, b) => acc + (b.metricas?.enviados || 0), 0)}
              </p>
            </div>
          </div>
        </div>


        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-4 sm:p-6 hover:shadow-xl transition-all duration-300 hover:bg-white/90">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-red-400 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                <FaExclamationTriangle className="text-white w-5 h-5 sm:w-6 sm:h-6" />
              </div>
            </div>
            <div className="ml-3 sm:ml-4">
              <p className="text-xs sm:text-sm font-semibold text-gray-700">Total Rebotes</p>
              <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
                {boletines.reduce((acc, b) => acc + (b.metricas?.rebotes || 0), 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de métricas detallada */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl border border-white/20">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="flex items-center gap-3 mb-4 sm:mb-6">
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <FaChartBar className="w-3 h-3 sm:w-4 sm:h-4 text-purple-600" />
            </div>
            <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">Métricas por Boletín</h3>
          </div>

          {boletines.filter(b => b.estado === 'enviado').length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4 flex justify-center">
                <FaChartBar />
              </div>
              <p className="text-gray-500 text-lg font-medium">
                No hay boletines enviados para mostrar métricas.
              </p>
              <p className="text-gray-400 text-sm mt-2">Las métricas aparecerán cuando envíes tu primer boletín</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-semibold text-black text-xs sm:text-sm">Boletín</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-semibold text-black text-xs sm:text-sm hidden md:table-cell">Fecha Envío</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-semibold text-black text-xs sm:text-sm">Enviados</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 font-semibold text-black text-xs sm:text-sm">Rebotes</th>
                  </tr>
                </thead>
                <tbody>
                  {boletines.filter(b => b.estado === 'enviado').map((boletin) => {
                    const metricas = boletin.metricas

                    return (
                      <tr key={boletin._id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2 sm:py-3 px-2 sm:px-4 font-medium text-xs sm:text-sm">
                          <div className="flex flex-col">
                            <span className="text-black">{boletin.asunto}</span>
                            <span className="text-black text-xs md:hidden">
                              {boletin.fechaEnvio ? new Date(boletin.fechaEnvio).toLocaleDateString('es-ES') : 'No enviado'}
                            </span>
                          </div>
                        </td>
                        <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm hidden md:table-cell text-black">
                          {boletin.fechaEnvio ? new Date(boletin.fechaEnvio).toLocaleDateString('es-ES') : '-'}
                        </td>
                        <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm font-medium text-black">{metricas?.enviados || 0}</td>
                        <td className="py-2 sm:py-3 px-2 sm:px-4 text-xs sm:text-sm text-black">{metricas?.rebotes || 0}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )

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
          popupConfig.type === 'error' ? 'bg-gradient-to-r from-red-500 to-red-600' :
          popupConfig.type === 'warning' ? 'bg-gradient-to-r from-yellow-500 to-yellow-600' :
          'bg-gradient-to-r from-blue-500 to-blue-600'
        } text-white text-center`}>
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center">
            {popupConfig.type === 'success' && <FaCheckCircle className="w-8 h-8" />}
            {popupConfig.type === 'error' && <FaTimesCircle className="w-8 h-8" />}
            {popupConfig.type === 'warning' && <FaExclamationTriangle className="w-8 h-8" />}
            {popupConfig.type === 'info' && (
              isLoadingSend || isLoadingCreate ?
                <FaSpinner className="w-8 h-8 animate-spin" /> :
                <FaInfoCircle className="w-8 h-8" />
            )}
          </div>
          <h3 className="text-xl font-bold">{popupConfig.title}</h3>
        </div>

        {/* Contenido del popup */}
        <div className="p-6">
          <p className="text-gray-700 text-center mb-6 leading-relaxed">
            {popupConfig.message}
          </p>

          {/* Botones - ocultar cuando está cargando */}
          {!(isLoadingSend || isLoadingCreate) && (
            <div className={`flex gap-3 ${popupConfig.showCancel ? 'justify-center' : 'justify-center'}`}>
              {popupConfig.showCancel && (
                <button
                  onClick={closePopup}
                  className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl transition-all duration-200 font-medium"
                >
                  Cancelar
                </button>
              )}
              <button
                onClick={() => {
                  setShowPopup(false)
                  if (popupConfig.onConfirm) {
                    popupConfig.onConfirm()
                  }
                }}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
                  popupConfig.type === 'success' ? 'bg-green-500 hover:bg-green-600 text-white' :
                  popupConfig.type === 'error' ? 'bg-red-500 hover:bg-red-600 text-white' :
                  popupConfig.type === 'warning' ? 'bg-yellow-500 hover:bg-yellow-600 text-white' :
                  'bg-blue-500 hover:bg-blue-600 text-white'
                }`}
              >
                {popupConfig.showCancel ? 'Confirmar' : 'Aceptar'}
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )

  // Modal de selección de clientes específicos
  const renderClientSelector = () => (
    <div className={`fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4 ${showClientSelector ? '' : 'hidden'}`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[95vh] sm:max-h-[90vh] overflow-hidden"
      >
        {/* Header del Modal */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 sm:p-6">
          <div className="flex justify-between items-start sm:items-center">
            <div className="flex-1">
              <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-white">Seleccionar Clientes</h3>
              <p className="text-blue-100 mt-1 text-xs sm:text-sm lg:text-base">Elige los destinatarios específicos para tu boletín</p>
            </div>
            <button
              onClick={closeClientSelector}
              className="text-white/80 hover:text-white hover:bg-white/10 rounded-full p-2 transition-all duration-200 ml-2"
            >
              <FaTimes className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>
        </div>

        {/* Barra de herramientas */}
        <div className="p-6 border-b border-gray-200 bg-gray-50">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            {/* Buscador mejorado */}
            <div className="relative flex-1 max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Buscar por nombre o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500 text-gray-900 bg-white shadow-sm"
              />
            </div>

            {/* Acciones rápidas */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  const allClientIds = filteredClientes.map(c => c._id!);
                  setSelectedSpecificClients(allClientIds);
                }}
                className="px-4 py-2 text-sm font-medium text-blue-700 bg-blue-100 hover:bg-blue-200 rounded-lg transition-colors"
              >
                Seleccionar Todos ({filteredClientes.length})
              </button>
              <button
                onClick={() => setSelectedSpecificClients([])}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors"
              >
                Limpiar Selección
              </button>
            </div>
          </div>

          {/* Estadísticas y filtros */}
          <div className="mt-4 flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span className="bg-white px-3 py-1 rounded-full border flex items-center gap-2">
                <FaChartBar className="text-blue-500" />
                {filteredClientes.length} clientes encontrados
              </span>
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium flex items-center gap-2">
                <FaCheck className="text-blue-600" />
                {selectedSpecificClients.length} seleccionados
              </span>
            </div>
          </div>
        </div>

        {/* Lista de clientes mejorada */}
        <div className="overflow-y-auto max-h-[50vh]">
          {filteredClientes.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4 flex justify-center">
                <FaSearchPlus />
              </div>
              <p className="text-gray-500 text-lg">No se encontraron clientes</p>
              <p className="text-gray-400 text-sm mt-2">Intenta con otros términos de búsqueda</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredClientes.map((cliente, index) => (
                <motion.div
                  key={cliente._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex items-center justify-between p-4 hover:bg-gray-50 cursor-pointer transition-all duration-200 ${
                    selectedSpecificClients.includes(cliente._id!)
                      ? 'bg-blue-50 border-l-4 border-blue-500'
                      : 'border-l-4 border-transparent'
                  }`}
                  onClick={() => toggleClientSelection(cliente._id!)}
                >
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={selectedSpecificClients.includes(cliente._id!)}
                        onChange={() => toggleClientSelection(cliente._id!)}
                        className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-2 border-gray-300 rounded transition-all duration-200"
                      />
                      {selectedSpecificClients.includes(cliente._id!) && (
                        <div className="absolute -top-1 -right-1 bg-blue-500 text-white rounded-full w-3 h-3 flex items-center justify-center text-xs">
                          <FaCheck className="w-2 h-2" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                          {cliente.nombre.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 text-lg">{cliente.nombre}</h4>
                          <p className="text-gray-600 text-sm flex items-center gap-1">
                            <FaEnvelope className="w-4 h-4" />
                            {cliente.email}
                          </p>
                          <p className="text-gray-500 text-xs mt-1">
                            Registrado: {new Date(cliente.fechaRegistro).toLocaleDateString('es-ES')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium shadow-sm ${
                      cliente.segmento === 'empresarial' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                      cliente.segmento === 'regular' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                      cliente.segmento === 'cliente_nuevo' ? 'bg-green-100 text-green-800 border border-green-200' :
                      'bg-gray-100 text-gray-800 border border-gray-200'
                    }`}>
                      <span className="flex items-center gap-1">
                        {cliente.segmento === 'cliente_nuevo' ? <><FaUserPlus className="w-3 h-3" /> Cliente Nuevo</> :
                         cliente.segmento === 'empresarial' ? <><FaBuilding className="w-3 h-3" /> Empresarial</> :
                         cliente.segmento === 'regular' ? <><FaUser className="w-3 h-3" /> Regular</> : <><FaQuestionCircle className="w-3 h-3" /> Sin segmento</>}
                      </span>
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium shadow-sm ${
                      cliente.activo ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-red-100 text-red-800 border border-red-200'
                    }`}>
                      <span className="flex items-center gap-1">
                        {cliente.activo ? <><FaCheckCircle className="w-3 h-3" /> Activo</> : <><FaTimesCircle className="w-3 h-3" /> Inactivo</>}
                      </span>
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Footer del modal */}
        <div className="p-4 sm:p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex flex-col gap-4">
            <div className="text-xs sm:text-sm text-gray-600">
              {selectedSpecificClients.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="font-medium">Clientes seleccionados:</span>
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full font-bold">
                    {selectedSpecificClients.length}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={closeClientSelector}
                className="px-4 sm:px-6 py-3 text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-xl transition-all duration-200 font-medium shadow-sm text-sm sm:text-base"
              >
                Cancelar
              </button>
              <button
                onClick={closeClientSelector}
                disabled={selectedSpecificClients.length === 0}
                className={`px-4 sm:px-6 py-3 rounded-xl font-medium shadow-sm transition-all duration-200 text-sm sm:text-base ${
                  selectedSpecificClients.length === 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg transform hover:-translate-y-0.5'
                }`}
              >
                <span className="hidden sm:inline">Confirmar Selección</span>
                <span className="sm:hidden">Confirmar</span>
                <span> ({selectedSpecificClients.length})</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="space-y-8"
        >
          {/* Header principal */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8 text-white">
            <div className="flex flex-col sm:flex-row items-center gap-4 mb-4 sm:mb-6">
              <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <FaEnvelope className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-white" />
              </div>
              <div className="text-center sm:text-left flex-1">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-1 sm:mb-2">
                  SE Logística - Centro de Comunicaciones
                </h1>
                <p className="text-blue-100 text-sm sm:text-base lg:text-lg">
                  Gestiona comunicaciones, envía boletines y analiza métricas de tus campañas
                </p>
              </div>
              <button
                onClick={() => {
                  localStorage.removeItem('admin_authenticated')
                  localStorage.removeItem('admin_session')
                  document.cookie = 'admin_authenticated=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
                  router.push('/admin')
                }}
                className="bg-red-500/20 hover:bg-red-500/30 text-white px-4 py-2 rounded-xl transition-all duration-200 text-sm font-medium backdrop-blur-sm border border-red-500/30"
              >
                Cerrar Sesión
              </button>
            </div>

            {/* Navegación por pestañas */}
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 bg-white/10 backdrop-blur-sm p-2 rounded-xl">
              <button
                onClick={() => setActiveSection('correos')}
                className={`flex-1 py-3 sm:py-4 px-3 sm:px-6 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 sm:gap-3 ${
                  activeSection === 'correos'
                    ? 'bg-white text-blue-600 shadow-lg transform scale-105'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <FaEnvelope className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Gestión de Correos</span>
                <span className="sm:hidden">Correos</span>
              </button>
              <button
                onClick={() => setActiveSection('boletines')}
                className={`flex-1 py-3 sm:py-4 px-3 sm:px-6 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 sm:gap-3 ${
                  activeSection === 'boletines'
                    ? 'bg-white text-green-600 shadow-lg transform scale-105'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <FaEdit className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Crear Boletines</span>
                <span className="sm:hidden">Boletines</span>
              </button>
              <button
                onClick={() => setActiveSection('metricas')}
                className={`flex-1 py-3 sm:py-4 px-3 sm:px-6 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2 sm:gap-3 ${
                  activeSection === 'metricas'
                    ? 'bg-white text-purple-600 shadow-lg transform scale-105'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <FaChartBar className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Métricas</span>
                <span className="sm:hidden">Métricas</span>
              </button>
            </div>
          </div>

          {/* Contenido de la sección activa */}
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            {activeSection === 'correos' && renderCorreosSection()}
            {activeSection === 'boletines' && renderBoletinesSection()}
            {activeSection === 'metricas' && renderMetricasSection()}
          </motion.div>
        </motion.div>
      </div>

      {/* Modal de selección de clientes */}
      {renderClientSelector()}

      {/* Popup personalizado */}
      {renderPopup()}
    </div>
  )
}