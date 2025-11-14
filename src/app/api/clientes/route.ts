import { NextRequest, NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongodb'
import Cliente from '@/lib/models/Cliente'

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

// Mapeo de cédulas a códigos específicos
const CODIGO_MAPPING: Record<string, string> = {
  '208780100': 'SE00119',
  '208780105': 'SE00120',
  '208280801': 'SE00121',
  '208160842': 'SE00122'
}

// Función para obtener el siguiente código de casillero disponible
async function getSiguienteCodigoCasillero(cedula?: string): Promise<string> {
  // Si hay mapeo específico para esta cédula, usarlo
  if (cedula && CODIGO_MAPPING[cedula]) {
    return CODIGO_MAPPING[cedula]
  }

  // Buscar todos los códigos existentes
  const clientesConCodigo = await Cliente.find({
    codigoCasillero: { $exists: true, $ne: null }
  }).select('codigoCasillero').lean()

  const codigosExistentes = new Set(
    clientesConCodigo.map(c => {
      const match = c.codigoCasillero?.match(/^SE(\d+)$/)
      return match ? parseInt(match[1], 10) : 0
    }).filter(n => n > 0)
  )

  // Buscar el primer número disponible empezando desde 119
  let numero = 119
  while (codigosExistentes.has(numero)) {
    numero++
  }

  return `SE${String(numero).padStart(5, '0')}`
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

    // Normalizar email a lowercase
    const normalizedEmail = email.toLowerCase().trim()

    // Verificar si el email ya existe
    const existingCliente = await Cliente.findOne({ email: normalizedEmail })

    // Verificar si la cédula ya existe (en cualquier usuario, incluyendo el actual si existe)
    if (cedula) {
      const existingCedulaCliente = await Cliente.findOne({ cedula })

      // Si existe un usuario con esa cédula y NO es el mismo usuario del email
      if (existingCedulaCliente && (!existingCliente || existingCedulaCliente._id.toString() !== existingCliente._id.toString())) {
        return NextResponse.json(
          { error: 'La cédula ya está registrada' },
          { status: 400 }
        )
      }
    }

    // Si el cliente existe pero NO tiene cédula asignada, actualizarlo
    if (existingCliente && !existingCliente.cedula) {
      console.log('Cliente existe sin cédula, actualizando información...')

      existingCliente.nombre = nombre
      existingCliente.telefono = telefono || existingCliente.telefono
      existingCliente.cedula = cedula
      existingCliente.direccion = direccion || existingCliente.direccion
      existingCliente.segmento = segmento || existingCliente.segmento

      // Asignar código de casillero si no tiene
      if (!existingCliente.codigoCasillero) {
        existingCliente.codigoCasillero = await getSiguienteCodigoCasillero(existingCliente.cedula)
      }

      await existingCliente.save()

      return NextResponse.json(existingCliente, { status: 200 })
    }

    // Si el cliente existe Y tiene cédula, no permitir duplicados
    if (existingCliente) {
      return NextResponse.json(
        { error: 'El email ya está registrado' },
        { status: 400 }
      )
    }

    console.log('Datos recibidos:', { nombre, email: normalizedEmail, telefono, cedula, direccion, segmento })

    const cliente = new Cliente({
      nombre,
      email: normalizedEmail,
      telefono,
      cedula,
      direccion,
      activo: activo !== undefined ? activo : true,
      fechaRegistro: fechaRegistro ? new Date(fechaRegistro) : new Date(),
      segmento: segmento || 'cliente_nuevo'
    })

    console.log('Cliente antes de guardar:', cliente.toObject())

    await cliente.save()

    // Generar y asignar el código de casillero después de guardar
    if (!cliente.codigoCasillero) {
      cliente.codigoCasillero = await getSiguienteCodigoCasillero(cliente.cedula)
      await cliente.save()
    }

    console.log('Cliente después de guardar:', cliente.toObject())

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