'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { FaUsers, FaCheckCircle, FaInfoCircle } from 'react-icons/fa'
import Navbar from '../navbar'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6 }
  }
}

const stagger = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1, delayChildren: 0.1 }
  }
}

export default function ReglamentoReferidos() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <Navbar />
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white pt-24 pb-16"
      >
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold mb-4">
            Reglamento del Programa de Referidos
          </h1>
          <p className="text-xl text-blue-100">SE Logística</p>
        </div>
      </motion.header>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-16">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="space-y-12"
        >
          {/* Sección 1: Objetivo */}
          <motion.section variants={fadeUp} className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mr-4">
                <FaInfoCircle className="w-6 h-6 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">1. Objetivo</h2>
            </div>
            <p className="text-gray-700 text-lg leading-relaxed">
              El Programa de Referidos de Selogística busca premiar a los clientes que recomienden nuestros servicios a nuevos usuarios.
            </p>
          </motion.section>

          {/* Sección 2: Vigencia */}
          <motion.section variants={fadeUp} className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">2. Vigencia</h2>
            <p className="text-gray-700 text-lg leading-relaxed">
              La promoción es válida por tiempo limitado y puede finalizar cuando Selogística lo determine, previo aviso en nuestras plataformas oficiales.
            </p>
          </motion.section>

          {/* Sección 3: Participación */}
          <motion.section variants={fadeUp} className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mr-4">
                <FaUsers className="w-6 h-6 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">3. Participación</h2>
            </div>
            <ul className="space-y-3 text-gray-700 text-lg">
              <li className="flex items-start">
                <FaCheckCircle className="w-5 h-5 text-green-500 mt-1 mr-3 flex-shrink-0" />
                Puede participar cualquier cliente con cuenta activa en Selogística.
              </li>
              <li className="flex items-start">
                <FaCheckCircle className="w-5 h-5 text-green-500 mt-1 mr-3 flex-shrink-0" />
                Para calificar como &quot;referido&quot;, la persona invitada debe registrarse y realizar al menos una compra o envío con nosotros.
              </li>
            </ul>
          </motion.section>

          {/* Sección 4: Mecánica del Programa */}
          <motion.section variants={fadeUp} className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-8 shadow-lg border border-purple-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">4. Mecánica del Programa</h2>
            <div className="grid gap-4">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-purple-100">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold text-gray-800">1 referido:</span>
                  <span className="bg-purple-100 text-purple-800 px-4 py-2 rounded-full text-sm font-medium">
                    50% descuento en el próximo envío
                  </span>
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-purple-100">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold text-gray-800">3 referidos:</span>
                  <span className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium">
                    1 envío gratis
                  </span>
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-purple-100">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold text-gray-800">5 referidos:</span>
                  <span className="bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium">
                    Tarjeta de compra por ₡15.000
                  </span>
                </div>
              </div>
            </div>
            <p className="text-gray-600 text-sm mt-6 bg-white p-4 rounded-xl border border-orange-200 bg-orange-50">
              <strong>Importante:</strong> Los premios no son acumulables y se otorgan según la cantidad de referidos válidos confirmados.
            </p>
          </motion.section>

          {/* Sección 5: Limitaciones */}
          <motion.section variants={fadeUp} className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">5. Limitaciones</h2>
            <ul className="space-y-3 text-gray-700 text-lg">
              <li className="flex items-start">
                <div className="w-2 h-2 bg-red-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                Los premios no son transferibles ni canjeables por efectivo.
              </li>
              <li className="flex items-start">
                <div className="w-2 h-2 bg-red-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                La promoción no aplica para cuentas duplicadas o creadas con fines fraudulentos.
              </li>
            </ul>
          </motion.section>

          {/* Sección 6: Condiciones Generales */}
          <motion.section variants={fadeUp} className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">6. Condiciones Generales</h2>
            <ul className="space-y-3 text-gray-700 text-lg">
              <li className="flex items-start">
                <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                Selogística se reserva el derecho de modificar, suspender o finalizar el programa en cualquier momento.
              </li>
              <li className="flex items-start">
                <div className="w-2 h-2 bg-gray-400 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                Cualquier cambio será comunicado a través del sitio web oficial.
              </li>
            </ul>
          </motion.section>

          {/* Sección 7: Aceptación del Reglamento */}
          <motion.section variants={fadeUp} className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl p-8 shadow-lg">
            <h2 className="text-2xl font-bold mb-4">7. Aceptación del Reglamento</h2>
            <p className="text-blue-100 text-lg leading-relaxed">
              La participación en el Programa de Referidos implica la aceptación total de este reglamento y de sus posibles modificaciones.
            </p>
          </motion.section>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center mt-16 py-8 border-t border-gray-200"
        >
          <p className="text-gray-500 text-sm">
            © 2025 SE Logística. Todos los derechos reservados.
          </p>
          <p className="text-gray-400 text-xs mt-2">
            Para más información, contacta nuestro equipo de atención al cliente.
          </p>
        </motion.div>
      </div>
    </div>
  )
}

