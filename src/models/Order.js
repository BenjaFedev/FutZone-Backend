import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ producto: mongoose.Schema.Types.ObjectId, nombre: String, precioUnitario: Number, cantidad: Number, imagen: String }],
  montoTotal: { type: Number, required: true, min: 0 },
  estado: { type: String, enum: ['pendiente', 'aprobado', 'rechazado', 'cancelado'], default: 'pendiente' },
  orderIdMP: { type: String, default: '' },
  paymentId: { type: String, default: '' },
  stockDescontado: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
