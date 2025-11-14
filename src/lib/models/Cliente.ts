import mongoose from 'mongoose'

const ClienteSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  telefono: { type: String, required: true },
  cedula: { type: String, required: true },
  direccion: { type: String, required: true },
  codigoCasillero: { type: String, unique: true, sparse: true },
  activo: { type: Boolean, default: true },
  fechaRegistro: { type: Date, default: Date.now },
  segmento: {
    type: String,
    enum: ['empresarial', 'regular', 'cliente_nuevo'],
    default: 'cliente_nuevo'
  }
}, {
  timestamps: true,
  strict: false
})

export default mongoose.models.Cliente || mongoose.model('Cliente', ClienteSchema)
