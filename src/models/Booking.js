import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cancha: { type: mongoose.Schema.Types.ObjectId, ref: 'Field', required: true },
  fecha: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  hora: { type: String, required: true, match: /^([01]\d|2[0-3]):00$/ },
  precio: { type: Number, required: true, min: 1 },
  estado: { type: String, enum: ['confirmada', 'cancelada'], default: 'confirmada' }
}, { timestamps: true });

bookingSchema.index({ cancha: 1, fecha: 1, hora: 1 }, { unique: true, partialFilterExpression: { estado: 'confirmada' } });
export default mongoose.model('Booking', bookingSchema);
