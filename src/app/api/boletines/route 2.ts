import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI!

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable')
}

let cached = global.mongoose

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null }
}

async function dbConnect() {
  if (cached.conn) {
    return cached.conn
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    }

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose
    })
  }

  try {
    cached.conn = await cached.promise
  } catch (e) {
    cached.promise = null
    throw e
  }

  return cached.conn
}

const BoletinSchema = new mongoose.Schema({
  titulo: { type: String, required: true },
  contenido: { type: String, required: true },
  fecha: { type: Date, default: Date.now },
  activo: { type: Boolean, default: true },
  prioridad: {
    type: String,
    enum: ['baja', 'media', 'alta'],
    default: 'media'
  }
}, {
  timestamps: true
})

const Boletin = mongoose.models.Boletin || mongoose.model('Boletin', BoletinSchema)

export async function GET() {
  try {
    await dbConnect()

    const boletines = await Boletin.find({})
      .sort({ fecha: -1, prioridad: -1 })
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
    const { titulo, contenido, fecha, activo, prioridad } = body

    if (!titulo || !contenido) {
      return NextResponse.json(
        { error: 'Título y contenido son requeridos' },
        { status: 400 }
      )
    }

    const boletin = new Boletin({
      titulo,
      contenido,
      fecha: fecha ? new Date(fecha) : new Date(),
      activo: activo !== undefined ? activo : true,
      prioridad: prioridad || 'media'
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