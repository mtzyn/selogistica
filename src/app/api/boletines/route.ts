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

export async function GET() {
  try {
    await dbConnect()

    const boletines = await Boletin.find({})
      .sort({ fechaCreacion: -1 })
      .lean()

    return NextResponse.json(boletines)
  } catch (error) {
    console.error('Error fetching boletines:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect()

    const body = await request.json()
    const { asunto, cuerpo, fechaCreacion, estado, destinatarios, adjuntos } = body

    if (!asunto || !cuerpo) {
      return NextResponse.json(
        { error: 'Asunto y cuerpo son requeridos' },
        { status: 400 }
      )
    }

    const boletin = new Boletin({
      asunto,
      cuerpo,
      fechaCreacion: fechaCreacion ? new Date(fechaCreacion) : new Date(),
      estado: estado || 'borrador',
      destinatarios: destinatarios || [],
      adjuntos: adjuntos || [],
      metricas: {
        enviados: 0,
        rebotes: 0
      }
    })

    await boletin.save()

    return NextResponse.json(boletin, { status: 201 })
  } catch (error) {
    console.error('Error creating boletin:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}