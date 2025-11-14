import { NextRequest, NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongodb'
import Cliente from '@/lib/models/Cliente'

// Mapeo de cédulas a códigos específicos
const CODIGO_MAPPING: Record<string, string> = {
  '208780100': 'SE00119',
  '208780105': 'SE00120',
  '208280801': 'SE00121',
  '208160842': 'SE00122'
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect()

    const resultados = []

    // PRIMERO: Obtener todos los clientes ordenados por fecha de registro
    const todosClientes = await Cliente.find({}).sort({ fechaRegistro: 1 })

    // Crear un Set con los números de códigos específicos que ya están asignados
    const numerosReservados = new Set([119, 120, 121, 122])

    // SEGUNDO: Asignar códigos específicos por cédula
    for (const [cedula, codigo] of Object.entries(CODIGO_MAPPING)) {
      const cliente = todosClientes.find(c => c.cedula === cedula)

      if (cliente) {
        await Cliente.findByIdAndUpdate(
          cliente._id,
          { codigoCasillero: codigo },
          { runValidators: false }
        )

        resultados.push({
          cedula,
          codigo,
          nombre: cliente.nombre,
          email: cliente.email,
          status: 'código específico asignado'
        })
      }
    }

    // TERCERO: Asignar códigos secuenciales a los demás clientes
    let siguienteNumero = 119

    for (const cliente of todosClientes) {
      // Si el cliente ya tiene un código específico asignado, saltarlo
      if (CODIGO_MAPPING[cliente.cedula]) {
        continue
      }

      // Buscar el siguiente número disponible (saltando los reservados)
      while (numerosReservados.has(siguienteNumero)) {
        siguienteNumero++
      }

      const nuevoCodigo = `SE${String(siguienteNumero).padStart(5, '0')}`

      await Cliente.findByIdAndUpdate(
        cliente._id,
        { codigoCasillero: nuevoCodigo },
        { runValidators: false }
      )

      numerosReservados.add(siguienteNumero)

      resultados.push({
        cedula: cliente.cedula,
        codigo: nuevoCodigo,
        nombre: cliente.nombre,
        email: cliente.email,
        status: 'código secuencial asignado'
      })

      siguienteNumero++
    }

    return NextResponse.json({
      mensaje: `Códigos de casillero asignados correctamente a ${resultados.length} clientes`,
      resultados
    }, { status: 200 })
  } catch (error) {
    console.error('Error asignando códigos:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
