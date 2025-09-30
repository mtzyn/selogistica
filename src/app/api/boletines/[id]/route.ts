import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI!

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable')
}

async function dbConnect() {
  try {
    await mongoose.connect(MONGODB_URI)
  } catch (error) {
    console.error('MongoDB connection error:', error)
    throw error
  }
}

const BoletinSchema = new mongoose.Schema({
  asunto: { type: String, required: true },
  cuerpo: { type: String, required: true },
  fechaCreacion: { type: Date, default: Date.now },
  fechaEnvio: { type: Date },
  estado: {
    type: String,
    enum: ['borrador', 'enviado', 'programado'],
    default: 'borrador'
  },
  destinatarios: [{ type: String }],
  adjuntos: [{ type: String }], // URLs de las fotos adjuntas
  // Nuevos campos de programación
  envioInmediato: { type: Boolean, default: true },
  fechaProgramada: { type: Date },
  repeticion: {
    tipo: {
      type: String,
      enum: ['una_vez', 'diario', 'semanal', 'mensual'],
      default: 'una_vez'
    },
    cantidad: { type: Number, default: 1 },
    ejecutadas: { type: Number, default: 0 }
  },
  metricas: {
    enviados: { type: Number, default: 0 },
    rebotes: { type: Number, default: 0 }
  }
}, {
  timestamps: true
})

const Boletin = mongoose.models.Boletin || mongoose.model('Boletin', BoletinSchema)

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect()

    const { id } = await params
    const body = await request.json()

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'ID de boletín inválido' },
        { status: 400 }
      )
    }

    const boletin = await Boletin.findByIdAndUpdate(
      id,
      {
        ...body,
        fechaCreacion: body.fechaCreacion ? new Date(body.fechaCreacion) : undefined,
        fechaEnvio: body.fechaEnvio ? new Date(body.fechaEnvio) : undefined
      },
      { new: true, runValidators: true }
    )

    if (!boletin) {
      return NextResponse.json(
        { error: 'Boletín no encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json(boletin)
  } catch (error) {
    console.error('Error updating boletin:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect()

    const { id } = await params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'ID de boletín inválido' },
        { status: 400 }
      )
    }

    const boletin = await Boletin.findByIdAndDelete(id)

    if (!boletin) {
      return NextResponse.json(
        { error: 'Boletín no encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({ message: 'Boletín eliminado correctamente' })
  } catch (error) {
    console.error('Error deleting boletin:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect()

    const { id } = await params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'ID de boletín inválido' },
        { status: 400 }
      )
    }

    const boletin = await Boletin.findById(id).lean()

    if (!boletin) {
      return NextResponse.json(
        { error: 'Boletín no encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json(boletin)
  } catch (error) {
    console.error('Error fetching boletin:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}