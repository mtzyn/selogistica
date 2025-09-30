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

const ClienteSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  telefono: { type: String },
  cedula: { type: String },
  direccion: { type: String },
  activo: { type: Boolean, default: true },
  fechaRegistro: { type: Date, default: Date.now },
  segmento: {
    type: String,
    enum: ['empresarial', 'regular', 'cliente_nuevo'],
    default: 'cliente_nuevo'
  }
}, {
  timestamps: true
})

const Cliente = mongoose.models.Cliente || mongoose.model('Cliente', ClienteSchema)

export async function GET() {
  try {
    await dbConnect()

    // Solo mostrar clientes activos (que no han cancelado su suscripción)
    const clientes = await Cliente.find({ activo: true })
      .sort({ fechaRegistro: -1 })
      .lean()

    return NextResponse.json(clientes)
  } catch (error) {
    console.error('Error fetching clientes:', error)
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
    const { nombre, email, telefono, cedula, direccion, activo, fechaRegistro, segmento } = body

    if (!nombre || !email) {
      return NextResponse.json(
        { error: 'Nombre y email son requeridos' },
        { status: 400 }
      )
    }

    // Verificar si el email ya existe
    const existingCliente = await Cliente.findOne({ email })
    if (existingCliente) {
      return NextResponse.json(
        { error: 'El email ya está registrado' },
        { status: 400 }
      )
    }

    const cliente = new Cliente({
      nombre,
      email,
      telefono,
      cedula,
      direccion,
      activo: activo !== undefined ? activo : true,
      fechaRegistro: fechaRegistro ? new Date(fechaRegistro) : new Date(),
      segmento: segmento || 'cliente_nuevo'
    })

    await cliente.save()

    return NextResponse.json(cliente, { status: 201 })
  } catch (error) {
    console.error('Error creating cliente:', error)

    // Manejo específico de errores de duplicación
    if (error && typeof error === 'object' && 'code' in error && (error as { code: number }).code === 11000) {
      return NextResponse.json(
        { error: 'El email ya está registrado' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}