import { NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongodb'
import Factura from '@/lib/models/Factura'
import Cliente from '@/lib/models/Cliente'
import nodemailer from 'nodemailer'

export async function GET() {
  try {
    await dbConnect()

    const facturas = await Factura.find().sort({ fecha: -1 })

    // Agregar nombre del cliente a cada factura
    const facturasConCliente = await Promise.all(
      facturas.map(async (factura) => {
        const cliente = await Cliente.findById(factura.clienteId)
        return {
          ...factura.toObject(),
          clienteNombre: cliente ? cliente.nombre : 'Cliente no encontrado'
        }
      })
    )

    return NextResponse.json(facturasConCliente)
  } catch (error) {
    console.error('Error al obtener facturas:', error)
    return NextResponse.json({ error: 'Error al obtener facturas' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { clienteId, numero, fecha, monto, moneda, estado, descripcion } = body

    if (!clienteId || !numero || !monto || !descripcion) {
      return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
    }

    await dbConnect()

    // Verificar que el cliente existe
    const cliente = await Cliente.findById(clienteId)
    if (!cliente) {
      return NextResponse.json({ error: 'Cliente no encontrado' }, { status: 404 })
    }

    // Verificar si ya existe una factura con ese número
    const facturaExistente = await Factura.findOne({ numero })
    if (facturaExistente) {
      return NextResponse.json({ error: 'Ya existe una factura con ese número' }, { status: 400 })
    }

    const nuevaFactura = await Factura.create({
      clienteId,
      numero,
      fecha: fecha || new Date(),
      monto,
      moneda: moneda || 'CRC',
      estado: estado || 'pendiente',
      descripcion
    })

    // Enviar notificación por correo al cliente
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: false,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      })

      const fechaFormateada = new Date(nuevaFactura.fecha).toLocaleDateString('es-CR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })

      const montoFormateado = new Intl.NumberFormat('es-CR', {
        style: 'currency',
        currency: moneda || 'CRC'
      }).format(monto)

      await transporter.sendMail({
        from: `"SE Logística" <${process.env.SMTP_USER}>`,
        to: cliente.email,
        subject: `Nueva factura asignada - ${numero}`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
              <tr>
                <td align="center">
                  <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                    <!-- Header -->
                    <tr>
                      <td style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); padding: 40px 30px; text-align: center;">
                        <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">SE Logística</h1>
                        <p style="margin: 10px 0 0 0; color: rgba(255, 255, 255, 0.9); font-size: 16px;">Nueva Factura Asignada</p>
                      </td>
                    </tr>

                    <!-- Content -->
                    <tr>
                      <td style="padding: 40px 30px;">
                        <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px; font-weight: 600;">¡Hola ${cliente.nombre}!</h2>

                        <p style="margin: 0 0 20px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
                          Se ha generado una nueva factura para tu cuenta. A continuación encontrarás los detalles:
                        </p>

                        <!-- Factura Details -->
                        <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0; background-color: #f9fafb; border-radius: 12px; overflow: hidden;">
                          <tr>
                            <td style="padding: 20px 30px; border-bottom: 1px solid #e5e7eb;">
                              <p style="margin: 0; color: #6b7280; font-size: 14px;">Número de Factura</p>
                              <p style="margin: 5px 0 0 0; color: #1f2937; font-size: 18px; font-weight: 600;">${numero}</p>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding: 20px 30px; border-bottom: 1px solid #e5e7eb;">
                              <p style="margin: 0; color: #6b7280; font-size: 14px;">Fecha</p>
                              <p style="margin: 5px 0 0 0; color: #1f2937; font-size: 16px; font-weight: 500;">${fechaFormateada}</p>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding: 20px 30px; border-bottom: 1px solid #e5e7eb;">
                              <p style="margin: 0; color: #6b7280; font-size: 14px;">Monto</p>
                              <p style="margin: 5px 0 0 0; color: #2563eb; font-size: 24px; font-weight: bold;">${montoFormateado}</p>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding: 20px 30px; border-bottom: 1px solid #e5e7eb;">
                              <p style="margin: 0; color: #6b7280; font-size: 14px;">Estado</p>
                              <p style="margin: 5px 0 0 0; color: #f59e0b; font-size: 16px; font-weight: 500; text-transform: capitalize;">${estado || 'pendiente'}</p>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding: 20px 30px;">
                              <p style="margin: 0; color: #6b7280; font-size: 14px;">Descripción</p>
                              <p style="margin: 5px 0 0 0; color: #1f2937; font-size: 16px; line-height: 1.5;">${descripcion}</p>
                            </td>
                          </tr>
                        </table>

                        <p style="margin: 20px 0 0 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                          Puedes ver el detalle completo de esta factura ingresando a tu cuenta en nuestra plataforma.
                        </p>

                        <div style="margin-top: 30px; padding-top: 30px; border-top: 1px solid #e5e7eb;">
                          <p style="margin: 0; color: #9ca3af; font-size: 12px; line-height: 1.5;">
                            Si tienes alguna pregunta sobre esta factura, no dudes en contactarnos.
                          </p>
                        </div>
                      </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                      <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                        <p style="margin: 0; color: #6b7280; font-size: 14px;">
                          © ${new Date().getFullYear()} SE Logística. Todos los derechos reservados.
                        </p>
                        <p style="margin: 10px 0 0 0; color: #9ca3af; font-size: 12px;">
                          Este es un correo automático, por favor no respondas a este mensaje.
                        </p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
          </html>
        `,
      })
    } catch (emailError) {
      console.error('Error al enviar email de notificación:', emailError)
      // No fallar la creación de factura si falla el email
    }

    return NextResponse.json(nuevaFactura, { status: 201 })
  } catch (error) {
    console.error('Error al crear factura:', error)
    return NextResponse.json({ error: 'Error al crear factura' }, { status: 500 })
  }
}
