import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'
import nodemailer from 'nodemailer'
import crypto from 'crypto'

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

const BoletinSchema = new mongoose.Schema({
  asunto: { type: String, required: true },
  cuerpo: { type: String, required: true },
  fechaCreacion: { type: Date, default: Date.now },
  fechaEnvio: { type: Date },
  estado: {
    type: String,
    enum: ['borrador', 'enviado', 'programado'],
    default: 'borrador'
  },
  destinatarios: [{ type: String }],
  adjuntos: [{ type: String }], // URLs de las fotos adjuntas
  // Nuevos campos de programación
  envioInmediato: { type: Boolean, default: true },
  fechaProgramada: { type: Date },
  repeticion: {
    tipo: {
      type: String,
      enum: ['una_vez', 'diario', 'semanal', 'mensual'],
      default: 'una_vez'
    },
    cantidad: { type: Number, default: 1 },
    ejecutadas: { type: Number, default: 0 }
  },
  metricas: {
    enviados: { type: Number, default: 0 },
    rebotes: { type: Number, default: 0 }
  }
}, {
  timestamps: true
})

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

const Boletin = mongoose.models.Boletin || mongoose.model('Boletin', BoletinSchema)
const Cliente = mongoose.models.Cliente || mongoose.model('Cliente', ClienteSchema)

// Configuración del transporter de nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true para puerto 465, false para otros puertos
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

// Función real de envío de correo
async function enviarCorreo(destinatario: string, asunto: string, cuerpo: string, adjuntos: string[] = []) {
  try {
    console.log(`Enviando correo a ${destinatario}...`)

    // Generar token de cancelación seguro
    const timestamp = Date.now()
    const secretKey = process.env.UNSUBSCRIBE_SECRET || 'SE_LOGISTICA_DEFAULT_SECRET'
    const dataToSign = `${destinatario}:${timestamp}`
    const signature = crypto.createHmac('sha256', secretKey).update(dataToSign).digest('hex')
    const unsubscribeToken = Buffer.from(`${dataToSign}:${signature}`).toString('base64')
    const unsubscribeUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://selogistica.shop'}/api/unsubscribe?token=${unsubscribeToken}&email=${encodeURIComponent(destinatario)}`

    // Procesar adjuntos para nodemailer
    const attachments = adjuntos.map((adjunto, index) => {
      // Si es base64, extraer el tipo de contenido y los datos
      const matches = adjunto.match(/^data:([^;]+);base64,(.+)$/)
      if (matches) {
        const mimeType = matches[1]
        const base64Data = matches[2]
        const extension = mimeType.split('/')[1]

        return {
          filename: `imagen_${index + 1}.${extension}`,
          content: Buffer.from(base64Data, 'base64'),
          contentType: mimeType
        }
      }

      // Si no es base64, asumir que es una URL (para futuros casos)
      return {
        filename: `imagen_${index + 1}.jpg`,
        path: adjunto
      }
    })

    const info = await transporter.sendMail({
      from: `"SE Logística" <${process.env.SMTP_USER}>`,
      to: destinatario,
      subject: asunto,
      attachments: attachments.length > 0 ? attachments : undefined,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">SE Logística</h1>
            <p style="color: #e0e7ff; margin: 10px 0 0 0;">Boletín Informativo</p>
          </div>
          <div style="padding: 30px; background: #ffffff;">
            <h2 style="color: #334155; margin-bottom: 20px;">${asunto}</h2>
            <div style="color: #64748b; line-height: 1.6; font-size: 16px;">
              ${cuerpo.replace(/\n/g, '<br>')}
            </div>
          </div>
          <div style="background: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #e2e8f0;">
            <p style="color: #64748b; margin: 0; font-size: 14px;">
              © 2025 SE Logística. Todos los derechos reservados.
            </p>
            <p style="color: #94a3b8; margin: 10px 0 0 0; font-size: 12px;">
              Este correo fue enviado desde nuestro sistema de boletines.
            </p>
            <p style="color: #94a3b8; margin: 15px 0 0 0; font-size: 11px; line-height: 1.4;">
              Si no deseas recibir más correos, haz clic en <a href="${unsubscribeUrl}" style="color: #94a3b8; text-decoration: underline; font-size: 11px;">Cancelar Suscripción</a>
            </p>
          </div>
        </div>
      `,
      text: cuerpo, // Versión texto plano como respaldo
    })

    console.log(`✅ Correo enviado exitosamente a ${destinatario}. ID: ${info.messageId}`)

    return {
      exito: true,
      destinatario,
      messageId: info.messageId,
      error: null
    }
  } catch (error) {
    console.error(`❌ Error enviando correo a ${destinatario}:`, error)

    return {
      exito: false,
      destinatario,
      error: error instanceof Error ? error.message : 'Error desconocido al enviar correo'
    }
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect()

    const { id } = await params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'ID de boletín inválido' },
        { status: 400 }
      )
    }

    // Buscar el boletín
    const boletin = await Boletin.findById(id)

    if (!boletin) {
      return NextResponse.json(
        { error: 'Boletín no encontrado' },
        { status: 404 }
      )
    }

    if (boletin.estado === 'enviado') {
      return NextResponse.json(
        { error: 'Este boletín ya fue enviado' },
        { status: 400 }
      )
    }

    // Obtener la lista de destinatarios basada en segmentos o IDs específicos
    let clientes = []

    if (boletin.destinatarios.length === 0 || boletin.destinatarios.includes('todos')) {
      // Si no hay destinatarios específicos o se seleccionó "todos", enviar a todos los clientes activos
      clientes = await Cliente.find({ activo: true })
    } else {
      // Verificar si los destinatarios son segmentos o IDs específicos
      const segmentosValidos = ['empresarial', 'regular', 'cliente_nuevo']
      const sonSegmentos = boletin.destinatarios.some((dest: string) => segmentosValidos.includes(dest))
      const sonIDs = boletin.destinatarios.some((dest: string) => mongoose.Types.ObjectId.isValid(dest))

      if (sonSegmentos) {
        // Filtrar por segmentos
        clientes = await Cliente.find({
          activo: true,
          segmento: { $in: boletin.destinatarios }
        })
      } else if (sonIDs) {
        // Filtrar por IDs específicos
        clientes = await Cliente.find({
          activo: true,
          _id: { $in: boletin.destinatarios }
        })
      }
    }

    if (clientes.length === 0) {
      return NextResponse.json(
        { error: 'No hay destinatarios válidos para enviar' },
        { status: 400 }
      )
    }

    // Simular el envío de correos
    const resultados = []
    let enviados = 0
    let rebotes = 0

    for (const cliente of clientes) {
      const resultado = await enviarCorreo(cliente.email, boletin.asunto, boletin.cuerpo, boletin.adjuntos || [])
      resultados.push(resultado)

      if (resultado.exito) {
        enviados++
      } else {
        rebotes++
        console.error(`Error enviando a ${cliente.email}:`, resultado.error)
      }
    }

    // Actualizar el boletín con las métricas de envío
    await Boletin.findByIdAndUpdate(id, {
      estado: 'enviado',
      fechaEnvio: new Date(),
      metricas: {
        enviados,
        rebotes
      }
    })

    return NextResponse.json({
      message: 'Boletín enviado exitosamente',
      estadisticas: {
        totalDestinatarios: clientes.length,
        enviados,
        rebotes,
        tasaExito: ((enviados / clientes.length) * 100).toFixed(1) + '%'
      }
    })

  } catch (error) {
    console.error('Error enviando boletín:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}