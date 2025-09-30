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

export async function POST(request: NextRequest) {
  try {
    await dbConnect()

    const body = await request.json()
    const { email } = body

    if (!email) {
      return NextResponse.json(
        { error: 'Email es requerido' },
        { status: 400 }
      )
    }

    // Buscar el cliente por email
    const cliente = await Cliente.findOne({ email })

    if (!cliente) {
      return NextResponse.json(
        { error: 'Cliente no encontrado' },
        { status: 404 }
      )
    }

    if (cliente.activo) {
      return NextResponse.json(
        { error: 'El cliente ya está activo' },
        { status: 400 }
      )
    }

    // Reactivar cliente
    await Cliente.findByIdAndUpdate(cliente._id, { activo: true })

    return NextResponse.json({
      message: `Cliente ${cliente.nombre} reactivado exitosamente`,
      cliente: {
        nombre: cliente.nombre,
        email: cliente.email,
        activo: true
      }
    })

  } catch (error) {
    console.error('Error reactivating cliente:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}