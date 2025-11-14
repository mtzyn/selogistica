'use client'

import React from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

export default function PrivacidadPage() {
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
              Política de Privacidad
            </h1>
            <p className="text-slate-600">Última actualización: {new Date().toLocaleDateString('es-CR', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>

          <div className="prose prose-slate max-w-none">
            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">1. Introducción</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              En SE LOGÍSTICA, valoramos y respetamos su privacidad. Esta política describe cómo recopilamos, usamos y protegemos
              su información personal cuando utiliza nuestros servicios.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">2. Información que Recopilamos</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Recopilamos la siguiente información:
            </p>
            <ul className="list-disc pl-6 text-slate-700 space-y-2 mb-4">
              <li><strong>Información de registro:</strong> Nombre, apellidos, correo electrónico, teléfono, cédula de identidad y dirección de entrega</li>
              <li><strong>Información de envío:</strong> Detalles de paquetes, números de tracking, contenido declarado y peso</li>
              <li><strong>Información de pago:</strong> Datos necesarios para procesar pagos (procesados de forma segura)</li>
              <li><strong>Información técnica:</strong> Dirección IP, tipo de navegador, cookies y datos de uso del sitio web</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">3. Uso de la Información</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Utilizamos su información para:
            </p>
            <ul className="list-disc pl-6 text-slate-700 space-y-2 mb-4">
              <li>Proporcionar y gestionar nuestros servicios de casillero y envío</li>
              <li>Procesar pagos y generar facturas</li>
              <li>Comunicarnos con usted sobre el estado de sus envíos</li>
              <li>Mejorar nuestros servicios y experiencia del usuario</li>
              <li>Cumplir con obligaciones legales y regulatorias</li>
              <li>Enviar notificaciones importantes sobre su cuenta</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">4. Cookies</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Utilizamos cookies para mejorar su experiencia en nuestro sitio web. Las cookies son archivos pequeños que se almacenan
              en su dispositivo y nos ayudan a:
            </p>
            <ul className="list-disc pl-6 text-slate-700 space-y-2 mb-4">
              <li>Mantener su sesión activa</li>
              <li>Recordar sus preferencias</li>
              <li>Analizar el tráfico del sitio web</li>
              <li>Mejorar la funcionalidad del sitio</li>
            </ul>
            <p className="text-slate-700 leading-relaxed mb-4">
              Puede configurar su navegador para rechazar cookies, pero esto puede afectar la funcionalidad del sitio.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">5. Compartir Información</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              No vendemos ni alquilamos su información personal a terceros. Podemos compartir información con:
            </p>
            <ul className="list-disc pl-6 text-slate-700 space-y-2 mb-4">
              <li><strong>Transportistas:</strong> Para procesar y entregar sus paquetes</li>
              <li><strong>Aduanas:</strong> Para cumplir con requisitos legales de importación/exportación</li>
              <li><strong>Procesadores de pago:</strong> Para procesar transacciones de forma segura</li>
              <li><strong>Autoridades legales:</strong> Cuando sea requerido por ley</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">6. Seguridad de Datos</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Implementamos medidas de seguridad técnicas y organizativas para proteger su información personal contra acceso no autorizado,
              pérdida, alteración o divulgación. Esto incluye:
            </p>
            <ul className="list-disc pl-6 text-slate-700 space-y-2 mb-4">
              <li>Cifrado SSL/TLS para transmisión de datos</li>
              <li>Almacenamiento seguro de contraseñas</li>
              <li>Acceso restringido a datos personales</li>
              <li>Copias de seguridad regulares</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">7. Sus Derechos</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Usted tiene derecho a:
            </p>
            <ul className="list-disc pl-6 text-slate-700 space-y-2 mb-4">
              <li>Acceder a su información personal</li>
              <li>Solicitar corrección de datos inexactos</li>
              <li>Solicitar eliminación de sus datos (sujeto a obligaciones legales)</li>
              <li>Oponerse al procesamiento de sus datos</li>
              <li>Retirar su consentimiento en cualquier momento</li>
            </ul>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">8. Retención de Datos</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Retenemos su información personal durante el tiempo necesario para proporcionar nuestros servicios y cumplir con
              obligaciones legales. Los datos de envíos se conservan por un mínimo de 5 años según requisitos fiscales y aduaneros.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">9. Menores de Edad</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Nuestros servicios están destinados a personas mayores de 18 años. No recopilamos intencionalmente información de menores de edad.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">10. Cambios a esta Política</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Podemos actualizar esta política de privacidad periódicamente. Le notificaremos sobre cambios significativos
              mediante un aviso en nuestro sitio web o por correo electrónico.
            </p>

            <h2 className="text-2xl font-bold text-slate-900 mt-8 mb-4">11. Contacto</h2>
            <p className="text-slate-700 leading-relaxed mb-4">
              Si tiene preguntas sobre esta política de privacidad o desea ejercer sus derechos, puede contactarnos:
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
