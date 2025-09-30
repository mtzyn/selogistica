import { NextResponse } from 'next/server'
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

export async function GET() {
  try {
    await dbConnect()

    // Endpoint administrativo: mostrar TODOS los clientes (activos e inactivos)
    const clientes = await Cliente.find({})
      .sort({ fechaRegistro: -1 })
      .lean()

    return NextResponse.json(clientes)
  } catch (error) {
    console.error('Error fetching all clientes:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}