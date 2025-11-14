import { NextRequest, NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongodb'
import Cliente from '@/lib/models/Cliente'

export async function POST(request: NextRequest) {
  try {
    await dbConnect()

    const body = await request.json()
    const { email, cedula } = body

    if (!email || !cedula) {
      return NextResponse.json(
        { error: 'Email y cédula son requeridos' },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()

    // Verificar si el email ya existe
    const existingCliente = await Cliente.findOne({ email: normalizedEmail })

    // Verificar si la cédula ya existe
    const existingCedulaCliente = await Cliente.findOne({ cedula })

    // Si existe un usuario con esa cédula
    if (existingCedulaCliente) {
      // Si NO es el mismo usuario del email (o si no hay usuario con ese email)
      if (!existingCliente || existingCedulaCliente._id.toString() !== existingCliente._id.toString()) {
        return NextResponse.json(
          { error: 'La cédula ya está registrada' },
          { status: 400 }
        )
      }
    }

    // Si el cliente existe Y tiene cédula, no permitir duplicados
    if (existingCliente && existingCliente.cedula) {
      return NextResponse.json(
        { error: 'El email ya está registrado' },
        { status: 400 }
      )
    }

    // Validación exitosa
    return NextResponse.json({
      valid: true,
      canUpdate: existingCliente && !existingCliente.cedula
    })
  } catch (error) {
    console.error('Error validando cliente:', error)
    return NextResponse.json(
      { error: 'Error al validar datos' },
      { status: 500 }
    )
  }
}
