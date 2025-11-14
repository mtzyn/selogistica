import mongoose from 'mongoose'

const PaqueteSchema = new mongoose.Schema({
  clienteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cliente',
    required: true
  },
  trackingNumber: {
    type: String,
    required: true
  },
  carrier: {
    type: String,
    required: false
  },
  descripcion: String,
  estado: {
    type: String,
    enum: ['pendiente', 'pre_alerta', 'en_transito', 'en_bodega', 'listo_entrega', 'entregado'],
    default: 'pendiente'
  },
  ubicacion: String,
  fechaEstimadaEntrega: Date,
  ultimaActualizacion: Date,
  eventos: [{
    fecha: Date,
    descripcion: String,
    ubicacion: String
  }],
  peso: Number,
  fechaCreacion: {
    type: Date,
    default: Date.now
  },
  activo: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Forzar recreación del modelo para reflejar cambios
if (mongoose.models.Paquete) {
  delete mongoose.models.Paquete
}

export default mongoose.model('Paquete', PaqueteSchema)
