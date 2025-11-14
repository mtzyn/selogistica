import mongoose from 'mongoose'

const FacturaSchema = new mongoose.Schema({
  clienteId: {
    type: String,
    required: true,
    index: true
  },
  numero: {
    type: String,
    required: true,
    unique: true
  },
  fecha: {
    type: Date,
    default: Date.now
  },
  monto: {
    type: Number,
    required: true
  },
  moneda: {
    type: String,
    enum: ['USD', 'CRC'],
    default: 'CRC'
  },
  estado: {
    type: String,
    enum: ['pagada', 'pendiente', 'vencida'],
    default: 'pendiente'
  },
  descripcion: {
    type: String,
    required: true
  },
  urlPdf: {
    type: String
  }
}, {
  timestamps: true
})

export default mongoose.models.Factura || mongoose.model('Factura', FacturaSchema)
