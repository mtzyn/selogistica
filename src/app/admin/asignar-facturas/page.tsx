'use client'

import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

interface Cliente {
  _id: string
  nombre: string
  email: string
  cedula: string
}

interface Factura {
  _id: string
  numero: string
  fecha: string
  monto: number
  moneda?: 'USD' | 'CRC'
  estado: 'pagada' | 'pendiente' | 'vencida'
  descripcion: string
  clienteId: string
  clienteNombre?: string
}

export default function AsignarFacturasPage() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [facturas, setFacturas] = useState<Factura[]>([])
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    clienteId: '',
    numero: '',
    monto: '',
    moneda: 'CRC' as 'USD' | 'CRC',
    estado: 'pendiente' as 'pagada' | 'pendiente' | 'vencida',
    descripcion: '',
    fecha: new Date().toISOString().split('T')[0]
  })
  const [submitting, setSubmitting] = useState(false)
  const [autoNumero, setAutoNumero] = useState(true)
  const [filtroCliente, setFiltroCliente] = useState('')
  const [editingFactura, setEditingFactura] = useState<Factura | null>(null)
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

  const generateFacturaNumber = (facturas: Factura[]) => {
    if (facturas.length === 0) return 'F-001'

    // Obtener todos los números existentes
    const numerosExistentes = facturas
      .map(f => {
        const match = f.numero.match(/F-(\d+)/)
        return match ? parseInt(match[1]) : 0
      })
      .filter(n => n > 0)

    // Encontrar el siguiente número disponible
    let nextNumber = 1
    while (numerosExistentes.includes(nextNumber)) {
      nextNumber++
    }

    return `F-${nextNumber.toString().padStart(3, '0')}`
  }

  const loadData = async () => {
    try {
      const [clientesRes, facturasRes] = await Promise.all([
        fetch('/api/admin/clientes'),
        fetch('/api/admin/facturas')
      ])

      if (clientesRes.ok) {
        const clientesData = await clientesRes.json()
        setClientes(clientesData)
      }

      if (facturasRes.ok) {
        const facturasData = await facturasRes.json()
        setFacturas(facturasData)

        // Generar número automático
        if (autoNumero) {
          const nextNumber = generateFacturaNumber(facturasData)
          setFormData(prev => ({ ...prev, numero: nextNumber }))
        }
      }
    } catch (error) {
      console.error('Error cargando datos:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const response = await fetch('/api/admin/facturas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          monto: parseFloat(formData.monto)
        })
      })

      if (response.ok) {
        showNotification('success', 'Factura asignada exitosamente')
        setShowModal(false)
        setFormData({
          clienteId: '',
          numero: '',
          monto: '',
          moneda: 'CRC',
          estado: 'pendiente',
          descripcion: '',
          fecha: new Date().toISOString().split('T')[0]
        })
        loadData()
      } else {
        const error = await response.json()
        showNotification('error', error.error || 'Error al asignar factura')
      }
    } catch (error) {
      console.error('Error:', error)
      showNotification('error', 'Error al asignar factura')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteFactura = async (facturaId: string) => {
    showConfirm('¿Estás seguro de eliminar esta factura?', async () => {
      try {
        const response = await fetch(`/api/admin/facturas/${facturaId}`, {
          method: 'DELETE'
        })

        if (response.ok) {
          showNotification('success', 'Factura eliminada exitosamente')
          loadData()
        } else {
          const error = await response.json()
          showNotification('error', error.error || 'Error al eliminar factura')
        }
      } catch (error) {
        console.error('Error:', error)
        showNotification('error', 'Error al eliminar factura')
      }
      setConfirmDialog({ show: false, message: '', onConfirm: () => {} })
    })
  }

  const handleUpdateEstado = async (facturaId: string, nuevoEstado: 'pagada' | 'pendiente' | 'vencida') => {
    try {
      const response = await fetch(`/api/admin/facturas/${facturaId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado })
      })

      if (response.ok) {
        showNotification('success', 'Estado actualizado exitosamente')
        loadData()
      } else {
        const error = await response.json()
        showNotification('error', error.error || 'Error al actualizar estado')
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

  const facturasFiltradas = filtroCliente
    ? facturas.filter(f => f.clienteId === filtroCliente)
    : facturas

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

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case 'pagada':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'vencida':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h1 className="text-xl font-black text-slate-900">Asignar Facturas</h1>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/admin/dashboard')}
                className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                Volver al Dashboard
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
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
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Facturas</p>
                  <p className="text-3xl font-black text-slate-900 mt-1">{facturas.length}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Pagadas</p>
                  <p className="text-3xl font-black text-green-600 mt-1">
                    {facturas.filter(f => f.estado === 'pagada').length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Pendientes</p>
                  <p className="text-3xl font-black text-yellow-600 mt-1">
                    {facturas.filter(f => f.estado === 'pendiente' || f.estado === 'vencida').length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Filtros y Nueva Factura */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 max-w-md">
              <label className="block text-sm font-bold text-slate-900 mb-2">Filtrar por Cliente</label>
              <select
                value={filtroCliente}
                onChange={(e) => setFiltroCliente(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-slate-900"
              >
                <option value="">Todos los clientes</option>
                {clientes.map((cliente) => (
                  <option key={cliente._id} value={cliente._id}>
                    {cliente.nombre} - {cliente.email}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-green-600 text-white font-bold rounded-xl hover:from-emerald-600 hover:to-green-700 transition-all shadow-lg flex items-center gap-2 mt-7"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Nueva Factura
            </button>
          </div>

          {/* Facturas List */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-xl font-black text-slate-900">Facturas Asignadas</h2>
            </div>

            <div className="divide-y divide-slate-200">
              {facturasFiltradas.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <p className="text-slate-600 font-medium">No hay facturas {filtroCliente ? 'para este cliente' : 'asignadas'}</p>
                  <p className="text-sm text-slate-500 mt-1">{filtroCliente ? 'Selecciona otro cliente o crea una nueva factura' : 'Crea una nueva factura para comenzar'}</p>
                </div>
              ) : (
                facturasFiltradas.map((factura) => (
                  <div key={factura._id} className="p-6 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-bold text-slate-900">Factura #{factura.numero}</h3>
                          <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getEstadoColor(factura.estado)}`}>
                            {factura.estado.charAt(0).toUpperCase() + factura.estado.slice(1)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 mb-1">{factura.descripcion}</p>
                        <p className="text-sm font-medium text-slate-700 mb-1">
                          Cliente: {factura.clienteNombre || 'N/A'}
                        </p>
                        <p className="text-xs text-slate-500">
                          Fecha: {new Date(factura.fecha).toLocaleDateString('es-CR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-2xl font-black text-slate-900">
                            ₡{factura.monto.toFixed(2)}
                          </p>
                          <p className="text-xs text-slate-500">CRC</p>
                        </div>
                        <div className="flex flex-col gap-2">
                          <select
                            value={factura.estado}
                            onChange={(e) => handleUpdateEstado(factura._id, e.target.value as any)}
                            className="px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-slate-900"
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="pagada">Pagada</option>
                            <option value="vencida">Vencida</option>
                          </select>
                          <button
                            onClick={() => handleDeleteFactura(factura._id)}
                            className="px-3 py-2 text-sm bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black text-slate-900">Nueva Factura</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">Cliente</label>
                <select
                  value={formData.clienteId}
                  onChange={(e) => setFormData({ ...formData, clienteId: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-slate-900"
                  required
                >
                  <option value="" className="text-slate-500">Seleccionar cliente</option>
                  {clientes.map((cliente) => (
                    <option key={cliente._id} value={cliente._id} className="text-slate-900">
                      {cliente.nombre} - {cliente.email}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-bold text-slate-900">Número de Factura</label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={autoNumero}
                      onChange={(e) => {
                        setAutoNumero(e.target.checked)
                        if (e.target.checked) {
                          const nextNumber = generateFacturaNumber(facturas)
                          setFormData({ ...formData, numero: nextNumber })
                        }
                      }}
                      className="w-4 h-4 text-green-600 rounded"
                    />
                    <span className="text-slate-600">Automático</span>
                  </label>
                </div>
                <input
                  type="text"
                  value={formData.numero}
                  onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                  disabled={autoNumero}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-slate-900 placeholder:text-slate-400 disabled:bg-slate-100 disabled:cursor-not-allowed"
                  placeholder="F-001"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">Monto</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.monto}
                  onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-slate-900 placeholder:text-slate-400"
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-900 mb-2">Estado</label>
                  <select
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value as any })}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-slate-900"
                    required
                  >
                    <option value="pendiente" className="text-slate-900">Pendiente</option>
                    <option value="pagada" className="text-slate-900">Pagada</option>
                    <option value="vencida" className="text-slate-900">Vencida</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-900 mb-2">Fecha</label>
                  <input
                    type="date"
                    value={formData.fecha}
                    onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-slate-900"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">Descripción</label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent text-slate-900 placeholder:text-slate-400"
                  rows={3}
                  placeholder="Descripción de la factura"
                  required
                />
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-6 py-3 border border-slate-300 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-500 to-green-600 text-white font-bold rounded-xl hover:from-emerald-600 hover:to-green-700 transition-all disabled:opacity-50"
                >
                  {submitting ? 'Creando...' : 'Crear Factura'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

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
