import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET() {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get('cliente_session')

    if (!session) {
      return NextResponse.json(
        { error: 'No autenticado' },
        { status: 401 }
      )
    }

    const clienteData = JSON.parse(session.value)

    // Asegurar que clienteId cookie existe para compatibilidad con otros endpoints
    const clienteId = cookieStore.get('clienteId')
    if (!clienteId && clienteData.id) {
      cookieStore.set('clienteId', clienteData.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7 // 7 días
      })
    }

    return NextResponse.json({
      success: true,
      cliente: clienteData
    })
  } catch (error) {
    console.error('Error verificando sesión:', error)
    return NextResponse.json(
      { error: 'Error al verificar sesión' },
      { status: 500 }
    )
  }
}
