import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true },
  apellido: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  telefono: { type: String, required: true, trim: true },
  password: { type: String, required: true, select: false },
  rol: { type: String, enum: ['cliente', 'admin'], default: 'cliente' },
  activo: { type: Boolean, default: true },
  verificado: { type: Boolean, default: false },
  codigoVerificacion: { type: String, select: false },
  vencimientoCodigo: { type: Date, select: false }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
