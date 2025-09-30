'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface Cliente {
  _id?: string
  nombre: string
  email: string
  activo: boolean
  fechaRegistro: Date
  segmento?: string
}

interface Boletin {
  _id?: string
  asunto: string
  cuerpo: string
  fechaCreacion: Date
  fechaEnvio?: Date
  estado: 'borrador' | 'enviado' | 'programado'
  destinatarios: string[]
  metricas?: {
    enviados: number
    abiertos: number
    clicks: number
    rebotes: number
  }
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
}

export default function AdminBoletinPage() {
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
    segmento: ''
  })

  // Estados para creación de boletines
  const [showBoletinForm, setShowBoletinForm] = useState(false)
  const [editandoBoletin, setEditandoBoletin] = useState<Boletin | null>(null)
  const [boletinFormData, setBoletinFormData] = useState<Boletin>({
    asunto: '',
    cuerpo: '',
    fechaCreacion: new Date(),
    estado: 'borrador',
    destinatarios: []
  })

  useEffect(() => {
    cargarClientes()
    cargarBoletines()
  }, [])

  const cargarClientes = async () => {
    try {
      const response = await fetch('/api/clientes')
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
    if (!confirm('¿Estás seguro de eliminar este cliente?')) return

    try {
      const response = await fetch(`/api/clientes/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        cargarClientes()
      }
    } catch (error) {
      console.error('Error eliminando cliente:', error)
    }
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
      segmento: ''
    })
    setEditandoCliente(null)
  }

  // Funciones para gestión de boletines
  const guardarBoletin = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const url = editandoBoletin ? `/api/boletines/${editandoBoletin._id}` : '/api/boletines'
      const method = editandoBoletin ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(boletinFormData),
      })

      if (response.ok) {
        cargarBoletines()
        resetBoletinForm()
        setShowBoletinForm(false)
      }
    } catch (error) {
      console.error('Error guardando boletín:', error)
    }
  }

  const eliminarBoletin = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este boletín?')) return

    try {
      const response = await fetch(`/api/boletines/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        cargarBoletines()
      }
    } catch (error) {
      console.error('Error eliminando boletín:', error)
    }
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
      destinatarios: []
    })
    setEditandoBoletin(null)
  }

  const enviarBoletin = async (boletinId: string) => {
    if (!confirm('¿Estás seguro de enviar este boletín a todos los destinatarios?')) return

    try {
      const response = await fetch(`/api/boletines/${boletinId}/enviar`, {
        method: 'POST',
      })

      if (response.ok) {
        cargarBoletines()
        alert('Boletín enviado exitosamente!')
      }
    } catch (error) {
      console.error('Error enviando boletín:', error)
    }
  }

  // Render de secciones
  const renderCorreosSection = () => (
    <div className="space-y-6">
      {/* Header de sección */}
      <div className="bg-white rounded-lg shadow-lg border p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Gestión de Correos</h2>
            <p className="text-gray-700">Administra la base de datos de clientes y sus correos</p>
          </div>
          <button
            onClick={() => {
              resetClienteForm()
              setShowClienteForm(true)
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Agregar Cliente
          </button>
        </div>
      </div>

      {/* Formulario de clientes */}
      {showClienteForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-white rounded-lg shadow-lg border p-6"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            {editandoCliente ? 'Editar Cliente' : 'Nuevo Cliente'}
          </h3>

          <form onSubmit={guardarCliente} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  value={clienteFormData.nombre}
                  onChange={(e) => setClienteFormData({ ...clienteFormData, nombre: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={clienteFormData.email}
                  onChange={(e) => setClienteFormData({ ...clienteFormData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Segmento
                </label>
                <select
                  value={clienteFormData.segmento}
                  onChange={(e) => setClienteFormData({ ...clienteFormData, segmento: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Seleccionar segmento</option>
                  <option value="premium">Premium</option>
                  <option value="regular">Regular</option>
                  <option value="nuevo">Nuevo</option>
                  <option value="inactivo">Inactivo</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado
                </label>
                <select
                  value={clienteFormData.activo.toString()}
                  onChange={(e) => setClienteFormData({ ...clienteFormData, activo: e.target.value === 'true' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="true">Activo</option>
                  <option value="false">Inactivo</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                {editandoCliente ? 'Actualizar' : 'Crear'} Cliente
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowClienteForm(false)
                  resetClienteForm()
                }}
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-lg transition-colors"
              >
                Cancelar
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Lista de clientes */}
      <div className="bg-white rounded-lg shadow-lg border">
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Clientes Registrados ({clientes.length})
          </h3>

          {clientes.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No hay clientes registrados aún.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Nombre</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Segmento</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Estado</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Fecha Registro</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {clientes.map((cliente) => (
                    <tr key={cliente._id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">{cliente.nombre}</td>
                      <td className="py-3 px-4">{cliente.email}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          cliente.segmento === 'premium' ? 'bg-purple-100 text-purple-800' :
                          cliente.segmento === 'regular' ? 'bg-blue-100 text-blue-800' :
                          cliente.segmento === 'nuevo' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {cliente.segmento || 'Sin segmento'}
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
                      <td className="py-3 px-4">
                        {new Date(cliente.fechaRegistro).toLocaleDateString('es-ES')}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => editarCliente(cliente)}
                            className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => cliente._id && eliminarCliente(cliente._id)}
                            className="text-red-600 hover:text-red-800 font-medium text-sm"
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
    <div className="space-y-6">
      {/* Header de sección */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Creación de Boletines</h2>
            <p className="text-gray-700">Crea y gestiona boletines de correo masivos</p>
          </div>
          <button
            onClick={() => {
              resetBoletinForm()
              setShowBoletinForm(true)
            }}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Crear Boletín
          </button>
        </div>
      </div>

      {/* Formulario de boletines */}
      {showBoletinForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-white rounded-lg shadow-lg border p-6"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            {editandoBoletin ? 'Editar Boletín' : 'Nuevo Boletín'}
          </h3>

          <form onSubmit={guardarBoletin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Asunto del Correo
              </label>
              <input
                type="text"
                value={boletinFormData.asunto}
                onChange={(e) => setBoletinFormData({ ...boletinFormData, asunto: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Ingresa el asunto del correo..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cuerpo del Correo
              </label>
              <textarea
                value={boletinFormData.cuerpo}
                onChange={(e) => setBoletinFormData({ ...boletinFormData, cuerpo: e.target.value })}
                rows={12}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Escribe el contenido del correo aquí..."
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Estado
                </label>
                <select
                  value={boletinFormData.estado}
                  onChange={(e) => setBoletinFormData({ ...boletinFormData, estado: e.target.value as 'borrador' | 'enviado' | 'programado' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="borrador">Borrador</option>
                  <option value="programado">Programado</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Destinatarios
                </label>
                <select
                  multiple
                  value={boletinFormData.destinatarios}
                  onChange={(e) => setBoletinFormData({
                    ...boletinFormData,
                    destinatarios: Array.from(e.target.selectedOptions, option => option.value)
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  size={3}
                >
                  <option value="todos">Todos los clientes activos</option>
                  <option value="premium">Solo clientes Premium</option>
                  <option value="regular">Solo clientes Regular</option>
                  <option value="nuevo">Solo clientes Nuevos</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Mantén presionado Ctrl/Cmd para seleccionar múltiples opciones
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                {editandoBoletin ? 'Actualizar' : 'Guardar'} Boletín
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowBoletinForm(false)
                  resetBoletinForm()
                }}
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-lg transition-colors"
              >
                Cancelar
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Lista de boletines */}
      <div className="bg-white rounded-lg shadow-lg border">
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">
            Boletines Creados ({boletines.length})
          </h3>

          {boletines.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No hay boletines creados aún.
            </p>
          ) : (
            <div className="space-y-4">
              {boletines.map((boletin) => (
                <div
                  key={boletin._id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="text-lg font-medium text-gray-900">
                          {boletin.asunto}
                        </h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          boletin.estado === 'enviado' ? 'bg-green-100 text-green-800' :
                          boletin.estado === 'programado' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {boletin.estado}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-2 line-clamp-3">{boletin.cuerpo}</p>
                      <div className="flex gap-4 text-sm text-gray-500">
                        <span>Creado: {new Date(boletin.fechaCreacion).toLocaleDateString('es-ES')}</span>
                        {boletin.fechaEnvio && (
                          <span>Enviado: {new Date(boletin.fechaEnvio).toLocaleDateString('es-ES')}</span>
                        )}
                        <span>Destinatarios: {boletin.destinatarios.length}</span>
                      </div>
                      {boletin.metricas && (
                        <div className="flex gap-4 text-sm text-gray-600 mt-2">
                          <span>📧 {boletin.metricas.enviados}</span>
                          <span>👁️ {boletin.metricas.abiertos}</span>
                          <span>🖱️ {boletin.metricas.clicks}</span>
                          <span>⚠️ {boletin.metricas.rebotes}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 ml-4">
                      {boletin.estado === 'borrador' && (
                        <button
                          onClick={() => boletin._id && enviarBoletin(boletin._id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm transition-colors"
                        >
                          Enviar
                        </button>
                      )}
                      <button
                        onClick={() => editarBoletin(boletin)}
                        className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => boletin._id && eliminarBoletin(boletin._id)}
                        className="text-red-600 hover:text-red-800 font-medium text-sm"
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
    <div className="space-y-6">
      {/* Header de sección */}
      <div className="bg-white rounded-lg shadow p-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Métricas y Estadísticas</h2>
          <p className="text-gray-600">Analiza el rendimiento de tus campañas de correo</p>
        </div>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 font-semibold">📧</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Enviados</p>
              <p className="text-2xl font-bold text-gray-900">
                {boletines.reduce((acc, b) => acc + (b.metricas?.enviados || 0), 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 font-semibold">👁️</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Abiertos</p>
              <p className="text-2xl font-bold text-gray-900">
                {boletines.reduce((acc, b) => acc + (b.metricas?.abiertos || 0), 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 font-semibold">🖱️</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Clicks</p>
              <p className="text-2xl font-bold text-gray-900">
                {boletines.reduce((acc, b) => acc + (b.metricas?.clicks || 0), 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <span className="text-red-600 font-semibold">⚠️</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Rebotes</p>
              <p className="text-2xl font-bold text-gray-900">
                {boletines.reduce((acc, b) => acc + (b.metricas?.rebotes || 0), 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de métricas detallada */}
      <div className="bg-white rounded-lg shadow-lg border">
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Métricas por Boletín</h3>

          {boletines.filter(b => b.estado === 'enviado').length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No hay boletines enviados para mostrar métricas.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Boletín</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Fecha Envío</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Enviados</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Abiertos</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Clicks</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Rebotes</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Tasa Apertura</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Tasa Click</th>
                  </tr>
                </thead>
                <tbody>
                  {boletines.filter(b => b.estado === 'enviado').map((boletin) => {
                    const metricas = boletin.metricas
                    const tasaApertura = metricas ? ((metricas.abiertos / metricas.enviados) * 100).toFixed(1) : '0'
                    const tasaClick = metricas ? ((metricas.clicks / metricas.enviados) * 100).toFixed(1) : '0'

                    return (
                      <tr key={boletin._id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium">{boletin.asunto}</td>
                        <td className="py-3 px-4">
                          {boletin.fechaEnvio ? new Date(boletin.fechaEnvio).toLocaleDateString('es-ES') : '-'}
                        </td>
                        <td className="py-3 px-4">{metricas?.enviados || 0}</td>
                        <td className="py-3 px-4">{metricas?.abiertos || 0}</td>
                        <td className="py-3 px-4">{metricas?.clicks || 0}</td>
                        <td className="py-3 px-4">{metricas?.rebotes || 0}</td>
                        <td className="py-3 px-4">
                          <span className={`font-semibold ${
                            parseFloat(tasaApertura) > 20 ? 'text-green-600' :
                            parseFloat(tasaApertura) > 10 ? 'text-yellow-600' :
                            'text-red-600'
                          }`}>
                            {tasaApertura}%
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`font-semibold ${
                            parseFloat(tasaClick) > 5 ? 'text-green-600' :
                            parseFloat(tasaClick) > 2 ? 'text-yellow-600' :
                            'text-red-600'
                          }`}>
                            {tasaClick}%
                          </span>
                        </td>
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

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="space-y-8"
        >
          {/* Header principal */}
          <div className="bg-white rounded-lg shadow-lg border p-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Sistema de Boletines Masivos
            </h1>
            <p className="text-gray-700 mb-6">
              Gestiona correos, crea boletines y analiza métricas de tus campañas
            </p>

            {/* Navegación por pestañas */}
            <div className="flex space-x-1 bg-gray-200 p-1 rounded-lg">
              <button
                onClick={() => setActiveSection('correos')}
                className={`flex-1 py-3 px-4 rounded-md text-sm font-semibold transition-colors ${
                  activeSection === 'correos'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-gray-700 hover:text-gray-900 hover:bg-gray-300'
                }`}
              >
                📧 Gestión de Correos
              </button>
              <button
                onClick={() => setActiveSection('boletines')}
                className={`flex-1 py-3 px-4 rounded-md text-sm font-semibold transition-colors ${
                  activeSection === 'boletines'
                    ? 'bg-green-600 text-white shadow-md'
                    : 'text-gray-700 hover:text-gray-900 hover:bg-gray-300'
                }`}
              >
                📝 Crear Boletines
              </button>
              <button
                onClick={() => setActiveSection('metricas')}
                className={`flex-1 py-3 px-4 rounded-md text-sm font-semibold transition-colors ${
                  activeSection === 'metricas'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-gray-700 hover:text-gray-900 hover:bg-gray-300'
                }`}
              >
                📊 Métricas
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
    </div>
  )
}