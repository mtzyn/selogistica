'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

export default function AsignarCodigosPage() {
  const [loading, setLoading] = useState(false)
  const [resultados, setResultados] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleAsignarCodigos = async () => {
    setLoading(true)
    setError(null)
    setResultados(null)

    try {
      const response = await fetch('/api/clientes/asignar-codigos', {
        method: 'POST'
      })

      const data = await response.json()

      if (response.ok) {
        setResultados(data)
      } else {
        setError(data.error || 'Error al asignar códigos')
      }
    } catch (err) {
      setError('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-8">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-2xl p-8"
        >
          <h1 className="text-3xl font-bold text-slate-900 mb-6">Asignar Códigos de Casillero</h1>

          <p className="text-slate-600 mb-4">
            Este proceso asignará códigos de casillero secuenciales a todos los clientes existentes.
          </p>

          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 mb-8">
            <p className="text-sm text-blue-900 font-medium mb-3">
              <strong>Códigos específicos por cédula:</strong>
            </p>
            <ul className="text-xs text-blue-800 space-y-1 mb-3">
              <li>• Cédula 208780100 → <strong>SE00119</strong></li>
              <li>• Cédula 208780105 → <strong>SE00120</strong></li>
              <li>• Cédula 208280801 → <strong>SE00121</strong></li>
              <li>• Cédula 208160842 → <strong>SE00122</strong></li>
            </ul>
            <p className="text-xs text-blue-700 mt-3">
              Los demás clientes recibirán códigos secuenciales (SE00123, SE00124, etc.)
            </p>
          </div>

          <button
            onClick={handleAsignarCodigos}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4 rounded-xl font-bold hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 transition-all shadow-lg"
          >
            {loading ? 'Asignando códigos...' : 'Asignar Códigos'}
          </button>

          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 bg-red-50 border-2 border-red-200 rounded-xl p-4"
            >
              <p className="text-red-700 font-medium">{error}</p>
            </motion.div>
          )}

          {resultados && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-6 bg-green-50 border-2 border-green-200 rounded-xl p-6"
            >
              <h2 className="text-xl font-bold text-green-900 mb-4">{resultados.mensaje}</h2>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {resultados.resultados?.map((r: any, i: number) => (
                  <div key={i} className="bg-white rounded-lg p-3 border border-green-200">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-bold text-slate-900">{r.nombre || 'Sin nombre'}</p>
                        <p className="text-sm text-slate-600">Cédula: {r.cedula}</p>
                        <p className="text-xs text-slate-500 mt-1">{r.email}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-bold text-lg text-blue-600">{r.codigo}</p>
                        <p className="text-xs text-green-600">
                          ✓ {r.status}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
