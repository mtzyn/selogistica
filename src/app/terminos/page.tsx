'use client'

import React from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

export default function TerminosPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-3">
              <img src="/logosl.png" alt="SE LOGÍSTICA" className="h-10 w-auto" />
            </Link>
            <Link
              href="/"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8 md:p-12"
        >
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
              Términos y Condiciones
            </h1>
            <p className="text-slate-600">Última actualización: {new Date().toLocaleDateString('es-CR', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>

          <div className="prose prose-slate max-w-none">
            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">1. Aceptación de los Términos</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Al acceder y utilizar los servicios de SE LOGÍSTICA, usted acepta estar sujeto a estos términos y condiciones.
              Si no está de acuerdo con alguna parte de estos términos, no debe utilizar nuestros servicios.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">2. Servicios Ofrecidos</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              SE LOGÍSTICA ofrece servicios de casillero internacional, consolidación de paquetes y envío de mercancías desde Estados Unidos a Costa Rica.
              Nuestros servicios incluyen:
            </p>
            <ul className="list-disc pl-6 text-slate-700 space-y-2 mb-4">
              <li>Asignación de dirección en Estados Unidos</li>
              <li>Recepción y almacenamiento de paquetes</li>
              <li>Consolidación de múltiples paquetes</li>
              <li>Envío internacional a Costa Rica</li>
              <li>Seguimiento de paquetes en tiempo real</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">3. Registro y Cuenta de Usuario</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Para utilizar nuestros servicios, debe registrarse y crear una cuenta proporcionando información precisa y completa.
              Usted es responsable de mantener la confidencialidad de su cuenta y contraseña.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">4. Tarifas y Pagos</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Los precios de nuestros servicios se basan en el peso y dimensiones de los paquetes. Las tarifas están sujetas a cambios sin previo aviso.
              El pago debe realizarse antes del envío de los paquetes. Aceptamos pagos a través de los métodos indicados en nuestra plataforma.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">5. Responsabilidades del Cliente</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              El cliente es responsable de:
            </p>
            <ul className="list-disc pl-6 text-slate-700 space-y-2 mb-4">
              <li>Proporcionar información de envío precisa y completa</li>
              <li>Asegurarse de que los artículos enviados no sean ilegales o prohibidos</li>
              <li>Pagar todas las tarifas aplicables de manera oportuna</li>
              <li>Declarar correctamente el contenido y valor de los paquetes</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">6. Artículos Prohibidos</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              No se permitirá el envío de artículos peligrosos, ilegales, perecederos, armas, drogas o cualquier material prohibido por las leyes
              de Estados Unidos o Costa Rica. SE LOGÍSTICA se reserva el derecho de rechazar cualquier paquete sin previo aviso.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">7. Limitación de Responsabilidad</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              SE LOGÍSTICA no será responsable por pérdidas, daños o retrasos causados por causas fuera de nuestro control razonable,
              incluyendo pero no limitado a desastres naturales, huelgas, problemas aduaneros o fallas de terceros transportistas.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">8. Seguros</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Recomendamos contratar un seguro para envíos de alto valor. SE LOGÍSTICA ofrece opciones de seguro adicional que puede adquirir
              al momento de solicitar el envío.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">9. Modificaciones a los Términos</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              SE LOGÍSTICA se reserva el derecho de modificar estos términos en cualquier momento. Las modificaciones entrarán en vigor
              inmediatamente después de su publicación en el sitio web.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">10. Contacto</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Si tiene preguntas sobre estos términos y condiciones, puede contactarnos a través de:
            </p>
            <ul className="list-none text-slate-700 space-y-2 mb-4">
              <li>📧 Email: selogistica3@gmail.com</li>
              <li>📱 WhatsApp: +506 6124-6667</li>
              <li>📍 Ubicación: San Ramón, Alajuela, Costa Rica</li>
            </ul>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
