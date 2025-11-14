import { NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongodb'
import Factura from '@/lib/models/Factura'

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()

    const factura = await Factura.findByIdAndDelete(params.id)

    if (!factura) {
      return NextResponse.json({ error: 'Factura no encontrada' }, { status: 404 })
    }

    return NextResponse.json({ success: true, message: 'Factura eliminada' })
  } catch (error) {
    console.error('Error al eliminar factura:', error)
    return NextResponse.json({ error: 'Error al eliminar factura' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { estado } = body

    if (!estado || !['pagada', 'pendiente', 'vencida'].includes(estado)) {
      return NextResponse.json({ error: 'Estado inválido' }, { status: 400 })
    }

    await dbConnect()

    const factura = await Factura.findByIdAndUpdate(
      params.id,
      { estado },
      { new: true }
    )

    if (!factura) {
      return NextResponse.json({ error: 'Factura no encontrada' }, { status: 404 })
    }

    return NextResponse.json(factura)
  } catch (error) {
    console.error('Error al actualizar factura:', error)
    return NextResponse.json({ error: 'Error al actualizar factura' }, { status: 500 })
  }
}
