import { NextRequest, NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongodb'
import Paquete from '@/lib/models/Paquete'
import { detectCarrier, getTrackingInfo } from '@/lib/tracking-simple'
import { cookies } from 'next/headers'

// GET - Obtener paquetes del cliente
export async function GET() {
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

    const paquetes = await Paquete.find({ clienteId: clienteData.id, activo: true })
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json(paquetes)
  } catch (error) {
    console.error('Error obteniendo paquetes:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

// POST - Agregar nuevo paquete
export async function POST(request: NextRequest) {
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

    const body = await request.json()
    const { trackingNumber, descripcion, peso } = body

    if (!trackingNumber) {
      return NextResponse.json(
        { error: 'Número de tracking es requerido' },
        { status: 400 }
      )
    }

    // Detectar carrier automáticamente
    const carrier = detectCarrier(trackingNumber)

    // Obtener información del tracking
    const trackingInfo = await getTrackingInfo(trackingNumber, carrier)

    // Crear paquete (priorizar peso manual sobre API)
    const paquete = new Paquete({
      clienteId: clienteData.id,
      trackingNumber: trackingNumber.trim(),
      carrier,
      descripcion: descripcion || '',
      estado: trackingInfo.estado,
      ubicacion: trackingInfo.ubicacion,
      fechaEstimadaEntrega: trackingInfo.fechaEstimadaEntrega,
      ultimaActualizacion: trackingInfo.ultimaActualizacion,
      eventos: trackingInfo.eventos,
      peso: peso || trackingInfo.peso || null
    })

    await paquete.save()

    return NextResponse.json(paquete, { status: 201 })
  } catch (error) {
    console.error('Error creando paquete:', error)
    return NextResponse.json(
      { error: 'Error al agregar paquete' },
      { status: 500 }
    )
  }
}
