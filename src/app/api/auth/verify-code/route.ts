import { NextRequest, NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongodb'
import VerificationCode from '@/lib/models/VerificationCode'

export async function POST(request: NextRequest) {
  try {
    await dbConnect()

    const body = await request.json()
    const { email, code } = body

    if (!email || !code) {
      return NextResponse.json(
        { error: 'Email y código son requeridos' },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()

    // Buscar código en la base de datos
    const verificationRecord = await VerificationCode.findOne({
      email: normalizedEmail,
      code: code.toString(),
      verified: false,
      expiresAt: { $gt: new Date() } // No expirado
    })

    if (!verificationRecord) {
      return NextResponse.json(
        { error: 'Código inválido o expirado' },
        { status: 400 }
      )
    }

    // Marcar como verificado
    verificationRecord.verified = true
    await verificationRecord.save()

    return NextResponse.json({
      success: true,
      message: 'Código verificado exitosamente'
    })
  } catch (error) {
    console.error('Error al verificar código:', error)
    return NextResponse.json(
      { error: 'Error al verificar el código' },
      { status: 500 }
    )
  }
}
