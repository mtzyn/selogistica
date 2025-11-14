import { NextRequest, NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongodb'
import Paquete from '@/lib/models/Paquete'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()

    const paquete = await Paquete.findByIdAndDelete(params.id)

    if (!paquete) {
      return NextResponse.json(
        { error: 'Paquete no encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true, message: 'Paquete eliminado' })
  } catch (error) {
    console.error('Error al eliminar paquete:', error)
    return NextResponse.json(
      { error: 'Error al eliminar paquete' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect()

    const body = await request.json()
    const { estado } = body

    if (!estado) {
      return NextResponse.json(
        { error: 'Estado es requerido' },
        { status: 400 }
      )
    }

    const paquete = await Paquete.findByIdAndUpdate(
      params.id,
      { estado },
      { new: true }
    )

    if (!paquete) {
      return NextResponse.json(
        { error: 'Paquete no encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json(paquete)
  } catch (error) {
    console.error('Error al actualizar paquete:', error)
    return NextResponse.json(
      { error: 'Error al actualizar paquete' },
      { status: 500 }
    )
  }
}
