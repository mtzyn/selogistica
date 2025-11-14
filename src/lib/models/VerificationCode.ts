import mongoose from 'mongoose'

const VerificationCodeSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    index: true
  },
  code: {
    type: String,
    required: true
  },
  expiresAt: {
    type: Date,
    required: true,
    index: { expires: 0 } // TTL index para eliminar automáticamente
  },
  verified: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
})

export default mongoose.models.VerificationCode || mongoose.model('VerificationCode', VerificationCodeSchema)
