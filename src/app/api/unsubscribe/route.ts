import { NextRequest, NextResponse } from 'next/server'
import mongoose from 'mongoose'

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

const Cliente = mongoose.models.Cliente || mongoose.model('Cliente', ClienteSchema)

export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')
    const email = searchParams.get('email')

    if (!token || !email) {
      return new NextResponse(
        `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Error - SE Logística</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; text-align: center; }
            .error { color: #ef4444; background: #fef2f2; padding: 20px; border-radius: 8px; border: 1px solid #fecaca; }
          </style>
        </head>
        <body>
          <h1>SE Logística</h1>
          <div class="error">
            <h2>Error en la cancelación</h2>
            <p>El enlace de cancelación no es válido o ha expirado.</p>
            <p>Por favor, contacta con nuestro equipo de soporte si sigues teniendo problemas.</p>
          </div>
        </body>
        </html>
        `,
        {
          status: 400,
          headers: {
            'Content-Type': 'text/html',
          },
        }
      )
    }

    // Buscar el cliente por email
    const cliente = await Cliente.findOne({ email: decodeURIComponent(email) })

    if (!cliente) {
      return new NextResponse(
        `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Cliente no encontrado - SE Logística</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; text-align: center; }
            .warning { color: #f59e0b; background: #fffbeb; padding: 20px; border-radius: 8px; border: 1px solid #fed7aa; }
          </style>
        </head>
        <body>
          <h1>SE Logística</h1>
          <div class="warning">
            <h2>Cliente no encontrado</h2>
            <p>No pudimos encontrar este email en nuestra base de datos.</p>
            <p>Es posible que ya hayas cancelado tu suscripción anteriormente.</p>
          </div>
        </body>
        </html>
        `,
        {
          status: 404,
          headers: {
            'Content-Type': 'text/html',
          },
        }
      )
    }

    // Marcar cliente como inactivo (desuscrito)
    await Cliente.findByIdAndUpdate(cliente._id, { activo: false })

    return new NextResponse(
      `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Suscripción cancelada - SE Logística</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            max-width: 600px;
            margin: 50px auto;
            padding: 20px;
            text-align: center;
            background: #f8fafc;
          }
          .container {
            background: white;
            padding: 40px;
            border-radius: 12px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .success {
            color: #10b981;
            background: #ecfdf5;
            padding: 20px;
            border-radius: 8px;
            border: 1px solid #a7f3d0;
            margin: 20px 0;
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 20px;
          }
          .btn {
            background: #3b82f6;
            color: white;
            text-decoration: none;
            padding: 12px 24px;
            border-radius: 6px;
            display: inline-block;
            margin-top: 20px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 style="margin: 0;">SE Logística</h1>
            <p style="margin: 10px 0 0 0;">Centro de Comunicaciones</p>
          </div>

          <div class="success">
            <h2>✅ Suscripción cancelada exitosamente</h2>
            <p><strong>${cliente.nombre}</strong>, has cancelado tu suscripción exitosamente de nuestros boletines.</p>
            <p>Tu email <strong>${cliente.email}</strong> ya no recibirá más comunicaciones de SE Logística.</p>
          </div>

          <p>Lamentamos verte partir. Si cambias de opinión en el futuro, puedes contactarnos para reactivar tu suscripción.</p>

          <p style="color: #64748b; font-size: 14px; margin-top: 30px;">
            Si cancelaste por error, contacta con nuestro equipo de soporte.
          </p>

          <a href="mailto:soporte@selogistica.shop" class="btn">Contactar Soporte</a>
        </div>
      </body>
      </html>
      `,
      {
        status: 200,
        headers: {
          'Content-Type': 'text/html',
        },
      }
    )

  } catch (error) {
    console.error('Error processing unsubscribe:', error)
    return new NextResponse(
      `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Error del servidor - SE Logística</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; text-align: center; }
          .error { color: #ef4444; background: #fef2f2; padding: 20px; border-radius: 8px; border: 1px solid #fecaca; }
        </style>
      </head>
      <body>
        <h1>SE Logística</h1>
        <div class="error">
          <h2>Error del servidor</h2>
          <p>Ocurrió un error al procesar la cancelación de tu suscripción. Por favor, inténtalo más tarde.</p>
          <p>Si el problema persiste, contacta con nuestro equipo de soporte.</p>
        </div>
      </body>
      </html>
      `,
      {
        status: 500,
        headers: {
          'Content-Type': 'text/html',
        },
      }
    )
  }
}