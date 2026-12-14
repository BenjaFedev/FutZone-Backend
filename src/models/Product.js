import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  descripcion: { type: String, required: true },
  precio: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0, default: 0 },
  categoria: { type: String, enum: ['indumentaria', 'pelotas', 'bebidas', 'accesorios'], required: true },
  imagen: { type: String, default: '' },
  imagenId: { type: String, default: '' },
  destacado: { type: Boolean, default: false },
  activo: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
