import { NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongodb'
import Cliente from '@/lib/models/Cliente'

export async function GET() {
  try {
    await dbConnect()
    const clientes = await Cliente.find().sort({ nombre: 1 })
    return NextResponse.json(clientes)
  } catch (error) {
    console.error('Error al obtener clientes:', error)
    return NextResponse.json({ error: 'Error al obtener clientes' }, { status: 500 })
  }
}
