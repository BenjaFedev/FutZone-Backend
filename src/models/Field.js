import mongoose from 'mongoose';

const fieldSchema = new mongoose.Schema({
  nombre: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 50 },
  tipo: { type: String, enum: ['F5', 'F7', 'F11'], required: true },
  superficie: { type: String, enum: ['sintetico', 'cesped'], required: true },
  precioHora: { type: Number, required: true, min: 1 },
  apertura: { type: String, required: true, match: /^([01]\d|2[0-3]):00$/ },
  cierre: { type: String, required: true, match: /^([01]\d|2[0-3]):00$/ },
  techada: { type: Boolean, default: false },
  descripcion: { type: String, required: true, minlength: 10, maxlength: 500 },
  imagen: { type: String, default: '' },
  imagenId: { type: String, default: '' },
  activa: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Field', fieldSchema);
