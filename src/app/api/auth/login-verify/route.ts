import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { dbConnect } from '@/lib/mongodb'
import Cliente from '@/lib/models/Cliente'
import VerificationCode from '@/lib/models/VerificationCode'

export async function POST(request: NextRequest) {
  try {
    await dbConnect()

    const body = await request.json()
    const { email, cedula, code } = body

    if (!email || !cedula || !code) {
      return NextResponse.json(
        { error: 'Email, cédula y código son requeridos' },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()

    // Verificar el código
    const verificationRecord = await VerificationCode.findOne({
      email: normalizedEmail,
      code: code.toString(),
      verified: false,
      expiresAt: { $gt: new Date() }
    })

    if (!verificationRecord) {
      return NextResponse.json(
        { error: 'Código inválido o expirado' },
        { status: 400 }
      )
    }

    // Buscar cliente por email y cédula
    const cliente = await Cliente.findOne({
      email: normalizedEmail,
      cedula: cedula.trim(),
      activo: true
    })

    if (!cliente) {
      return NextResponse.json(
        { error: 'Credenciales incorrectas o cuenta inactiva' },
        { status: 401 }
      )
    }

    // Marcar código como verificado
    verificationRecord.verified = true
    await verificationRecord.save()

    // Crear sesión - guardar datos del cliente en cookie
    const cookieStore = await cookies()
    cookieStore.set('cliente_session', JSON.stringify({
      id: cliente._id.toString(),
      email: cliente.email,
      nombre: cliente.nombre,
      telefono: cliente.telefono,
      cedula: cliente.cedula,
      direccion: cliente.direccion,
      segmento: cliente.segmento,
      codigoCasillero: cliente.codigoCasillero
    }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 // 7 días
    })

    // Guardar clienteId para otros endpoints
    cookieStore.set('clienteId', cliente._id.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 // 7 días
    })

    return NextResponse.json({
      success: true,
      cliente: {
        id: cliente._id,
        nombre: cliente.nombre,
        email: cliente.email,
        telefono: cliente.telefono,
        cedula: cliente.cedula,
        direccion: cliente.direccion,
        segmento: cliente.segmento,
        codigoCasillero: cliente.codigoCasillero
      }
    })
  } catch (error) {
    console.error('Error en login verify:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
