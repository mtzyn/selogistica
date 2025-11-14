import { NextRequest, NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongodb'
import Paquete from '@/lib/models/Paquete'
import { cookies } from 'next/headers'

// DELETE - Eliminar paquete
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get('cliente_session')

    if (!session) {
      return NextResponse.json(
        { error: 'No autenticado' },
        { status: 401 }
      )
    }

    const clienteData = JSON.parse(session.value)
    await dbConnect()

    const { id } = await params

    const paquete = await Paquete.findOneAndDelete({
      _id: id,
      clienteId: clienteData.id
    })

    if (!paquete) {
      return NextResponse.json(
        { error: 'Paquete no encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error eliminando paquete:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
