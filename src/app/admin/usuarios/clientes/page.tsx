'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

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

export default function AdminClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadClientes()
  }, [])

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

  const filteredClientes = clientes.filter(cliente =>
    cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cliente.cedula.includes(searchTerm) ||
    cliente.codigoCasillero?.includes(searchTerm)
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="h-16 w-16 rounded-full border-4 border-blue-600 border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Cargando clientes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-2xl p-8"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Clientes Registrados</h1>
              <p className="text-slate-600 mt-2">Total: {clientes.length} clientes</p>
            </div>
          </div>

          {/* Buscador */}
          <div className="mb-6">
            <input
              type="text"
              placeholder="Buscar por nombre, email, cédula o código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
            />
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

          {/* Estadísticas */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
              <p className="text-sm text-blue-600 font-medium">Total Clientes</p>
              <p className="text-2xl font-bold text-blue-700 mt-1">{clientes.length}</p>
            </div>
            <div className="bg-green-50 rounded-xl p-4 border border-green-200">
              <p className="text-sm text-green-600 font-medium">Activos</p>
              <p className="text-2xl font-bold text-green-700 mt-1">
                {clientes.filter(c => c.activo).length}
              </p>
            </div>
            <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
              <p className="text-sm text-purple-600 font-medium">Nuevos</p>
              <p className="text-2xl font-bold text-purple-700 mt-1">
                {clientes.filter(c => c.segmento === 'cliente_nuevo').length}
              </p>
            </div>
            <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
              <p className="text-sm text-amber-600 font-medium">Con Código</p>
              <p className="text-2xl font-bold text-amber-700 mt-1">
                {clientes.filter(c => c.codigoCasillero).length}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
