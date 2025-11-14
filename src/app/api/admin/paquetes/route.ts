import { NextRequest, NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongodb'
import Paquete from '@/lib/models/Paquete'
import { detectCarrier, getTrackingInfo } from '@/lib/tracking-simple'

export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const paquetes = await Paquete.find().sort({ fechaCreacion: -1 })

    return NextResponse.json(paquetes)
  } catch (error) {
    console.error('Error al obtener paquetes:', error)
    return NextResponse.json(
      { error: 'Error al obtener paquetes' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect()

    const body = await request.json()
    const { trackingNumber, clienteId, descripcion, peso } = body

    if (!trackingNumber || !clienteId) {
      return NextResponse.json(
        { error: 'Número de tracking y cliente son requeridos' },
        { status: 400 }
      )
    }

    // Verificar si ya existe el tracking number
    const existente = await Paquete.findOne({ trackingNumber })
    if (existente) {
      return NextResponse.json(
        { error: 'Este número de tracking ya existe' },
        { status: 400 }
      )
    }

    // Detectar carrier y obtener información de tracking
    const carrier = detectCarrier(trackingNumber)
    const trackingInfo = await getTrackingInfo(trackingNumber, carrier)

    const paquete = await Paquete.create({
      trackingNumber: trackingNumber.trim(),
      clienteId,
      carrier,
      descripcion: descripcion || trackingInfo.ubicacion || '',
      peso: peso ? parseFloat(peso) : null,
      estado: trackingInfo.estado,
      ubicacion: trackingInfo.ubicacion,
      fechaEstimadaEntrega: trackingInfo.fechaEstimadaEntrega,
      ultimaActualizacion: trackingInfo.ultimaActualizacion,
      eventos: trackingInfo.eventos,
      fechaCreacion: new Date()
    })

    return NextResponse.json(paquete, { status: 201 })
  } catch (error) {
    console.error('Error al crear paquete:', error)
    return NextResponse.json(
      { error: 'Error al crear paquete' },
      { status: 500 }
    )
  }
}
