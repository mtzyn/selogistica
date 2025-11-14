'use client'

import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

interface Cliente {
  _id: string
  nombre: string
  email: string
  casillero: string
}

interface Paquete {
  _id: string
  trackingNumber: string
  clienteId: string
  clienteNombre?: string
  descripcion: string
  peso: number
  estado: string
  fechaCreacion: string
}

export default function AsignarPaquetesPage() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [paquetes, setPaquetes] = useState<Paquete[]>([])
  const [filtroCliente, setFiltroCliente] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    trackingNumber: '',
    clienteId: '',
    descripcion: '',
    peso: ''
  })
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
    const adminAuth = localStorage.getItem('admin_authenticated')
    if (adminAuth === 'true') {
      setIsAuthenticated(true)
      loadData()
    } else {
      router.push('/admin')
    }
    setLoading(false)
  }, [router])

  const loadData = async () => {
    try {
      const [clientesRes, paquetesRes] = await Promise.all([
        fetch('/api/admin/clientes'),
        fetch('/api/admin/paquetes')
      ])

      if (clientesRes.ok) {
        const clientesData = await clientesRes.json()
        setClientes(clientesData)
      }

      if (paquetesRes.ok) {
        const paquetesData = await paquetesRes.json()
        setPaquetes(paquetesData)
      }
    } catch (error) {
      console.error('Error cargando datos:', error)
      showNotification('error', 'Error al cargar datos')
    }
  }

  const resetForm = () => {
    setFormData({
      trackingNumber: '',
      clienteId: '',
      descripcion: '',
      peso: ''
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/admin/paquetes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          peso: parseFloat(formData.peso)
        })
      })

      if (response.ok) {
        showNotification('success', 'Paquete asignado exitosamente')
        resetForm()
        setShowForm(false)
        loadData()
      } else {
        const data = await response.json()
        showNotification('error', data.error || 'Error al asignar paquete')
      }
    } catch (error) {
      console.error('Error:', error)
      showNotification('error', 'Error al asignar paquete')
    }
  }

  const handleDelete = async (paqueteId: string) => {
    showConfirm('¿Estás seguro de eliminar este paquete?', async () => {
      try {
        const response = await fetch(`/api/admin/paquetes/${paqueteId}`, {
          method: 'DELETE'
        })

        if (response.ok) {
          showNotification('success', 'Paquete eliminado exitosamente')
          loadData()
        } else {
          showNotification('error', 'Error al eliminar paquete')
        }
      } catch (error) {
        console.error('Error:', error)
        showNotification('error', 'Error al eliminar paquete')
      }
      setConfirmDialog({ show: false, message: '', onConfirm: () => {} })
    })
  }

  const handleUpdateEstado = async (paqueteId: string, estado: string) => {
    try {
      const response = await fetch(`/api/admin/paquetes/${paqueteId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado })
      })

      if (response.ok) {
        showNotification('success', 'Estado actualizado exitosamente')
        loadData()
      } else {
        showNotification('error', 'Error al actualizar estado')
      }
    } catch (error) {
      console.error('Error:', error)
      showNotification('error', 'Error al actualizar estado')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('admin_authenticated')
    localStorage.removeItem('admin_session')
    document.cookie = 'admin_authenticated=; path=/; max-age=0'
    router.push('/admin')
  }

  const paquetesFiltrados = filtroCliente
    ? paquetes.filter(p => p.clienteId === filtroCliente)
    : paquetes

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Cargando...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-4 sm:h-16 gap-4 sm:gap-0">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <h1 className="text-lg sm:text-xl font-black text-slate-900 flex-1">Asignar Paquetes</h1>
              <button
                onClick={() => setShowForm(true)}
                className="sm:ml-4 px-3 sm:px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg text-xs sm:text-sm font-medium transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center gap-2 whitespace-nowrap"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="hidden sm:inline">Asignar Paquete</span>
                <span className="sm:hidden">Asignar</span>
              </button>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => router.push('/admin/dashboard')}
                className="text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                <span className="hidden sm:inline">Volver al Dashboard</span>
                <span className="sm:hidden">Dashboard</span>
              </button>
              <button
                onClick={handleLogout}
                className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Formulario de Asignar Paquete */}
          {showForm && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-black text-slate-900">Nuevo Paquete</h3>
                <button
                  onClick={() => {
                    setShowForm(false)
                    resetForm()
                  }}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">Número de Tracking</label>
                    <input
                      type="text"
                      value={formData.trackingNumber}
                      onChange={(e) => setFormData({ ...formData, trackingNumber: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">Cliente</label>
                    <select
                      value={formData.clienteId}
                      onChange={(e) => setFormData({ ...formData, clienteId: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900"
                      required
                    >
                      <option value="">Seleccionar cliente</option>
                      {clientes.map((cliente) => (
                        <option key={cliente._id} value={cliente._id}>
                          {cliente.nombre} - {cliente.casillero}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">Descripción</label>
                    <input
                      type="text"
                      value={formData.descripcion}
                      onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">Peso (kg)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.peso}
                      onChange={(e) => setFormData({ ...formData, peso: e.target.value })}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900"
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-medium"
                  >
                    Asignar Paquete
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false)
                      resetForm()
                    }}
                    className="px-6 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl transition-all duration-300 font-medium"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Paquetes</p>
                  <p className="text-3xl font-black text-slate-900 mt-1">{paquetes.length}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">En Tránsito</p>
                  <p className="text-3xl font-black text-amber-600 mt-1">
                    {paquetes.filter(p => p.estado === 'en_transito' || p.estado === 'transit').length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Entregados</p>
                  <p className="text-3xl font-black text-green-600 mt-1">
                    {paquetes.filter(p => p.estado === 'entregado' || p.estado === 'delivered').length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Filtro por cliente */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <label className="block text-sm font-bold text-slate-900 mb-2">Filtrar por cliente</label>
            <select
              value={filtroCliente}
              onChange={(e) => setFiltroCliente(e.target.value)}
              className="w-full md:w-1/2 px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900"
            >
              <option value="">Todos los clientes</option>
              {clientes.map((cliente) => (
                <option key={cliente._id} value={cliente._id}>
                  {cliente.nombre}
                </option>
              ))}
            </select>
          </div>

          {/* Lista de Paquetes */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-black text-slate-900">Paquetes ({paquetesFiltrados.length})</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">Tracking</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">Cliente</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">Descripción</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">Peso</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">Estado</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-slate-600 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {paquetesFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center">
                        <p className="text-slate-600 font-medium">No se encontraron paquetes</p>
                      </td>
                    </tr>
                  ) : (
                    paquetesFiltrados.map((paquete) => {
                      const cliente = clientes.find(c => c._id === paquete.clienteId)
                      return (
                        <tr key={paquete._id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-bold text-slate-900">{paquete.trackingNumber}</p>
                            <p className="text-xs text-slate-500">
                              {new Date(paquete.fechaCreacion).toLocaleDateString('es-CR')}
                            </p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm text-slate-900">{cliente?.nombre || 'N/A'}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm text-slate-900">{paquete.descripcion}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm text-slate-900">{paquete.peso} kg</p>
                          </td>
                          <td className="px-6 py-4">
                            <select
                              value={paquete.estado}
                              onChange={(e) => handleUpdateEstado(paquete._id, e.target.value)}
                              className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900"
                            >
                              <option value="pendiente">Pendiente</option>
                              <option value="en_transito">En Tránsito</option>
                              <option value="en_bodega">En Bodega</option>
                              <option value="entregado">Entregado</option>
                            </select>
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => handleDelete(paquete._id)}
                              className="px-4 py-2 text-sm font-medium bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                            >
                              Eliminar
                            </button>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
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
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
          >
            <h3 className="text-xl font-black text-slate-900 mb-4">Confirmar acción</h3>
            <p className="text-slate-600 mb-6">{confirmDialog.message}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDialog({ show: false, message: '', onConfirm: () => {} })}
                className="flex-1 px-4 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-medium transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={confirmDialog.onConfirm}
                className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-medium transition-colors"
              >
                Confirmar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
