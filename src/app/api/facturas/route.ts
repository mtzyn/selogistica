import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { dbConnect } from '@/lib/mongodb'
import Factura from '@/lib/models/Factura'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const clienteId = cookieStore.get('clienteId')?.value

    if (!clienteId) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    await dbConnect()
    const facturas = await Factura.find({ clienteId }).sort({ fecha: -1 })

    return NextResponse.json(facturas)
  } catch (error) {
    console.error('Error al obtener facturas:', error)
    return NextResponse.json({ error: 'Error al obtener facturas' }, { status: 500 })
  }
}
