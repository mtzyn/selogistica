'use client'

import { useState, useEffect } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'

interface Cliente {
  _id: string
  nombre: string
  email: string
  telefono: string
  cedula: string
  direccion: string
  codigoCasillero?: string
  segmento: string
  activo: boolean
  fechaRegistro: string
}

interface ClienteFormData {
  nombre: string
  email: string
  telefono: string
  cedula: string
  direccion: string
  segmento: 'empresarial' | 'regular' | 'cliente_nuevo'
  activo: boolean
}

const initialFormState: ClienteFormData = {
  nombre: '',
  email: '',
  telefono: '',
  cedula: '',
  direccion: '',
  segmento: 'cliente_nuevo',
  activo: true,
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
    transition: { staggerChildren: 0.1 },
  },
}

export default function AdminClientesPage() {
  const router = useRouter()
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [formData, setFormData] = useState<ClienteFormData>(initialFormState)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [formSuccess, setFormSuccess] = useState<string | null>(null)
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null)
  const [clienteToDelete, setClienteToDelete] = useState<Cliente | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const adminAuth = localStorage.getItem('admin_authenticated')
    if (adminAuth === 'true') {
      setIsAuthenticated(true)
      loadClientes()
    } else {
      router.push('/admin')
    }
  }, [router])

  useEffect(() => {
    if (formSuccess) {
      const timeout = setTimeout(() => setFormSuccess(null), 4000)
      return () => clearTimeout(timeout)
    }
  }, [formSuccess])

  const loadClientes = async () => {
    try {
      const response = await fetch('/api/clientes/all')
      if (response.ok) {
        const data = await response.json()
        setClientes(data)
      }
    } catch (error) {
      console.error('Error cargando clientes:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenCreateModal = () => {
    setEditingCliente(null)
    setFormData(initialFormState)
    setFormError(null)
    setFormSuccess(null)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    if (isSubmitting) return
    setIsModalOpen(false)
    setFormError(null)
    setEditingCliente(null)
    setFormData(initialFormState)
  }

  const handleOpenEditModal = (cliente: Cliente) => {
    setEditingCliente(cliente)
    setFormData({
      nombre: cliente.nombre || '',
      email: cliente.email || '',
      telefono: cliente.telefono || '',
      cedula: cliente.cedula || '',
      direccion: cliente.direccion || '',
      segmento: (cliente.segmento as ClienteFormData['segmento']) || 'cliente_nuevo',
      activo: cliente.activo ?? true,
    })
    setFormError(null)
    setFormSuccess(null)
    setIsModalOpen(true)
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = event.target
    const fieldName = name as keyof ClienteFormData

    setFormData(prev => ({
      ...prev,
      [fieldName]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)
    setIsSubmitting(true)

    const isEditing = Boolean(editingCliente)
    const endpoint = isEditing && editingCliente ? `/api/clientes/${editingCliente._id}` : '/api/clientes'
    const method = isEditing ? 'PUT' : 'POST'

    try {
      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          email: formData.email.trim().toLowerCase(),
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        setFormError(
          data?.error ||
          (isEditing
            ? 'No se pudo actualizar el usuario. Intenta nuevamente.'
            : 'No se pudo crear el usuario. Intenta nuevamente.')
        )
        return
      }

      await loadClientes()
      setFormSuccess(
        isEditing
          ? 'Usuario actualizado correctamente.'
          : 'Usuario añadido correctamente.'
      )
      setFormError(null)
      setIsModalOpen(false)
      setFormData(initialFormState)
      setEditingCliente(null)
    } catch (error) {
      console.error('Error al guardar usuario:', error)
      setFormError(
        isEditing
          ? 'Error interno del servidor al actualizar. Intenta nuevamente.'
          : 'Error interno del servidor al crear. Intenta nuevamente.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRequestDelete = (cliente: Cliente) => {
    setClienteToDelete(cliente)
    setDeleteError(null)
  }

  const handleCancelDelete = () => {
    if (isDeleting) return
    setClienteToDelete(null)
    setDeleteError(null)
  }

  const handleConfirmDelete = async () => {
    if (!clienteToDelete) return

    setIsDeleting(true)
    setDeleteError(null)

    try {
      const response = await fetch(`/api/clientes/${clienteToDelete._id}`, {
        method: 'DELETE',
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        setDeleteError(data?.error || 'No se pudo eliminar el usuario. Intenta nuevamente.')
        return
      }

      await loadClientes()
      setFormSuccess('Usuario eliminado correctamente.')
      setClienteToDelete(null)
    } catch (error) {
      console.error('Error al eliminar usuario:', error)
      setDeleteError('Error interno del servidor. Intenta nuevamente.')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('admin_authenticated')
    localStorage.removeItem('admin_session')
    document.cookie = 'admin_authenticated=; path=/; max-age=0'
    router.push('/admin')
  }

  const filteredClientes = clientes.filter(cliente =>
    cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.cedula.includes(searchTerm) ||
    cliente.codigoCasillero?.includes(searchTerm)
  )

  if (loading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push('/admin/dashboard')}
                className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center hover:scale-105 transition-transform"
              >
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-xl font-black text-slate-900">Gestión de Usuarios</h1>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial="hidden"
          animate="show"
          variants={stagger}
          className="space-y-8"
        >
          {/* Welcome Banner */}
          <motion.div variants={fadeUp} className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 p-8 md:p-12 text-white shadow-2xl">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00em0wLTEwYzAtMi4yMS0xLjc5LTQtNC00cy00IDEuNzktNCA0IDEuNzkgNCA0IDQgNC0xLjc5IDQtNHoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>
            <div className="relative z-10">
              <h2 className="text-4xl md:text-5xl font-black mb-3">
                Base de Datos de Clientes
              </h2>
              <p className="text-blue-100 text-lg">
                Total de clientes registrados: {clientes.length}
              </p>
            </div>
          </motion.div>

          {/* Estadísticas */}
          <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-slate-600 font-medium">Total</p>
                  <p className="text-2xl font-bold text-slate-900">{clientes.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-slate-600 font-medium">Activos</p>
                  <p className="text-2xl font-bold text-slate-900">{clientes.filter(c => c.activo).length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-slate-600 font-medium">Nuevos</p>
                  <p className="text-2xl font-bold text-slate-900">{clientes.filter(c => c.segmento === 'cliente_nuevo').length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-slate-600 font-medium">Con Código</p>
                  <p className="text-2xl font-bold text-slate-900">{clientes.filter(c => c.codigoCasillero).length}</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Tabla */}
          <motion.div variants={fadeUp} className="bg-white rounded-3xl shadow-2xl p-8">

          {formSuccess && (
            <div className="mb-6 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
              {formSuccess}
            </div>
          )}

          {/* Buscador */}
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-lg">
              <input
                type="text"
                placeholder="Buscar por nombre, email, cédula o código..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 pl-12 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all text-slate-900"
              />
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20"
            >
              Añadir usuario
            </button>
          </div>

          {/* Tabla de clientes */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-slate-200">
                  <th className="text-left py-4 px-4 font-bold text-slate-700">Código</th>
                  <th className="text-left py-4 px-4 font-bold text-slate-700">Nombre</th>
                  <th className="text-left py-4 px-4 font-bold text-slate-700">Email</th>
                  <th className="text-left py-4 px-4 font-bold text-slate-700">Teléfono</th>
                  <th className="text-left py-4 px-4 font-bold text-slate-700">Cédula</th>
                  <th className="text-left py-4 px-4 font-bold text-slate-700">Dirección</th>
                  <th className="text-left py-4 px-4 font-bold text-slate-700">Estado</th>
                  <th className="text-left py-4 px-4 font-bold text-slate-700">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredClientes.map((cliente, index) => (
                  <motion.tr
                    key={cliente._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <span className="font-mono font-bold text-blue-600">
                        {cliente.codigoCasillero || 'N/A'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium text-slate-900">{cliente.nombre}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          {cliente.segmento === 'cliente_nuevo' && 'Nuevo'}
                          {cliente.segmento === 'regular' && 'Regular'}
                          {cliente.segmento === 'empresarial' && 'Empresarial'}
                        </p>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <a
                        href={`mailto:${cliente.email}`}
                        className="text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {cliente.email}
                      </a>
                    </td>
                    <td className="py-4 px-4">
                      <a
                        href={`tel:${cliente.telefono}`}
                        className="text-slate-700 hover:text-blue-600"
                      >
                        {cliente.telefono}
                      </a>
                    </td>
                    <td className="py-4 px-4">
                      <span className="font-mono text-sm text-slate-700">
                        {cliente.cedula}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-sm text-slate-600 max-w-xs truncate" title={cliente.direccion}>
                        {cliente.direccion}
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                        cliente.activo
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${
                          cliente.activo ? 'bg-green-500' : 'bg-red-500'
                        }`}></span>
                        {cliente.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(cliente)}
                          className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5h2m-2 4h2m-5 4h8m-7 4h6M5 7h2m10-2h2a2 2 0 012 2v12a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2h2" />
                          </svg>
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRequestDelete(cliente)}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500/40"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7h6m-7 0h8m-8 0a1 1 0 01-1-1V5a1 1 0 011-1h3m4 0h3a1 1 0 011 1v1a1 1 0 01-1 1" />
                          </svg>
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>

            {filteredClientes.length === 0 && (
              <div className="text-center py-12">
                <p className="text-slate-500">No se encontraron clientes</p>
              </div>
            )}
          </div>
          </motion.div>
        </motion.div>
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
            onClick={handleCloseModal}
          ></div>
          <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingCliente ? 'Editar usuario' : 'Añadir nuevo usuario'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {editingCliente
                    ? 'Actualiza la información del cliente seleccionado.'
                    : 'Completa la información del cliente para registrarlo en la base de datos.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="rounded-full bg-slate-100 p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700 disabled:opacity-50"
                aria-label="Cerrar"
                disabled={isSubmitting}
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor="nombre">
                    Nombre completo
                  </label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    value={formData.nombre}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor="email">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor="telefono">
                    Teléfono
                  </label>
                  <input
                    id="telefono"
                    name="telefono"
                    type="tel"
                    value={formData.telefono}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor="cedula">
                    Cédula
                  </label>
                  <input
                    id="cedula"
                    name="cedula"
                    type="text"
                    value={formData.cedula}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor="direccion">
                    Dirección
                  </label>
                  <textarea
                    id="direccion"
                    name="direccion"
                    value={formData.direccion}
                    onChange={handleInputChange}
                    rows={3}
                    className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  ></textarea>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor="segmento">
                    Segmento
                  </label>
                  <select
                    id="segmento"
                    name="segmento"
                    value={formData.segmento}
                    onChange={handleInputChange}
                    className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm text-slate-900 transition focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  >
                    <option value="cliente_nuevo">Cliente nuevo</option>
                    <option value="regular">Regular</option>
                    <option value="empresarial">Empresarial</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700" htmlFor="codigoCasilleroPreview">
                    Código de casillero
                  </label>
                  <input
                    id="codigoCasilleroPreview"
                    name="codigoCasilleroPreview"
                    type="text"
                    value={editingCliente?.codigoCasillero || 'Se asignará automáticamente'}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <label className="inline-flex items-center gap-3 text-sm font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    name="activo"
                    checked={formData.activo}
                    onChange={handleInputChange}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Usuario activo
                </label>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-slate-200"
                    disabled={isSubmitting}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-80"
                  >
                    {isSubmitting
                      ? editingCliente
                        ? 'Guardando cambios...'
                        : 'Guardando...'
                      : editingCliente
                        ? 'Guardar cambios'
                        : 'Guardar usuario'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {clienteToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
            onClick={handleCancelDelete}
          ></div>
          <div className="relative z-10 w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Eliminar usuario</h2>
                <p className="mt-1 text-sm text-slate-500">
                  ¿Estás seguro de que deseas eliminar a{' '}
                  <span className="font-semibold text-slate-900">{clienteToDelete.nombre}</span>? Esta acción no se puede deshacer.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelDelete}
                className="rounded-full bg-slate-100 p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700 disabled:opacity-50"
                aria-label="Cerrar"
                disabled={isDeleting}
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {deleteError && (
              <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {deleteError}
              </div>
            )}

            <div className="mt-6 flex flex-col gap-3 md:flex-row md:justify-end">
              <button
                type="button"
                onClick={handleCancelDelete}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:opacity-60"
                disabled={isDeleting}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex items-center justify-center rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-500/30 disabled:cursor-not-allowed disabled:opacity-80"
                disabled={isDeleting}
              >
                {isDeleting ? 'Eliminando...' : 'Eliminar usuario'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
