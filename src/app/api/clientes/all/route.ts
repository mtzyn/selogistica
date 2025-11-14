import { NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongodb'
import Cliente from '@/lib/models/Cliente'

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