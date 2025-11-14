import { NextRequest, NextResponse } from 'next/server'
import { dbConnect } from '@/lib/mongodb'
import Cliente from '@/lib/models/Cliente'
import VerificationCode from '@/lib/models/VerificationCode'
import nodemailer from 'nodemailer'

function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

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

    // Normalizar email y buscar cliente por email y cédula
    const normalizedEmail = email.toLowerCase().trim()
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

    // Generar código de 6 dígitos
    const code = generateVerificationCode()

    // Guardar código en la base de datos (expira en 10 minutos)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

    // Eliminar códigos anteriores no verificados del mismo email
    await VerificationCode.deleteMany({ email: normalizedEmail, verified: false })

    // Crear nuevo código
    await VerificationCode.create({
      email: normalizedEmail,
      code,
      expiresAt,
      verified: false
    })

    // Configurar transporter de nodemailer
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })

    // Enviar email con el código
    await transporter.sendMail({
      from: `"SE Logística" <${process.env.SMTP_USER}>`,
      to: normalizedEmail,
      subject: 'Código de verificación de inicio de sesión - SE Logística',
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
                  <tr>
                    <td style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); padding: 40px 30px; text-align: center;">
                      <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">SE Logística</h1>
                      <p style="margin: 10px 0 0 0; color: rgba(255, 255, 255, 0.9); font-size: 16px;">Código de Inicio de Sesión</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 40px 30px;">
                      <h2 style="margin: 0 0 20px 0; color: #1f2937; font-size: 24px; font-weight: 600;">¡Hola ${cliente.nombre}!</h2>
                      <p style="margin: 0 0 20px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
                        Has solicitado iniciar sesión en tu cuenta de SE Logística. Por favor utiliza el siguiente código de verificación:
                      </p>
                      <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                        <tr>
                          <td align="center" style="background-color: #f3f4f6; border-radius: 12px; padding: 30px;">
                            <div style="font-size: 48px; font-weight: bold; color: #2563eb; letter-spacing: 8px; font-family: 'Courier New', monospace;">
                              ${code}
                            </div>
                          </td>
                        </tr>
                      </table>
                      <p style="margin: 0 0 20px 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                        Este código expirará en <strong>10 minutos</strong>. Si no solicitaste este código, puedes ignorar este mensaje.
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
                      <p style="margin: 0; color: #6b7280; font-size: 14px;">
                        © ${new Date().getFullYear()} SE Logística. Todos los derechos reservados.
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

    return NextResponse.json({
      success: true,
      message: 'Código de verificación enviado. Por favor revisa tu correo.'
    })
  } catch (error) {
    console.error('Error en login:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
