import { NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongodb'
import Factura from '@/lib/models/Factura'
import { cookies } from 'next/headers'

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Verificar sesión
    const cookieStore = await cookies()
    const clienteId = cookieStore.get('clienteId')?.value

    if (!clienteId) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    await dbConnect()

    // Verificar que la factura pertenece al cliente
    const factura = await Factura.findById(params.id)

    if (!factura) {
      return NextResponse.json({ error: 'Factura no encontrada' }, { status: 404 })
    }

    if (factura.clienteId.toString() !== clienteId) {
      return NextResponse.json({ error: 'No tienes permiso para pagar esta factura' }, { status: 403 })
    }

    if (factura.estado === 'pagada') {
      return NextResponse.json({ error: 'Esta factura ya está pagada' }, { status: 400 })
    }

    // Actualizar estado a pagada
    factura.estado = 'pagada'
    await factura.save()

    return NextResponse.json({
      success: true,
      message: 'Pago registrado exitosamente',
      factura
    })
  } catch (error) {
    console.error('Error al procesar el pago:', error)
    return NextResponse.json({ error: 'Error al procesar el pago' }, { status: 500 })
  }
}
