import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Reglamento del Programa de Referidos - SE Logística',
  description: 'Conoce todos los términos y condiciones del Programa de Referidos de SE Logística. Obtén descuentos y premios por recomendar nuestros servicios.',
}

export default function ReglamentoReferidosLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}