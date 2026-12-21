
import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 80
  },
  descripcion: {
    type: String,
    required: true,
    trim: true,
    minlength: 10,
    maxlength: 500
  },
  precio: {
    type: Number,
    required: true,
    min: [Number.MIN_VALUE, 'El precio debe ser mayor que cero']
  },
  stock: {
    type: Number,
    required: true,
    default: 0,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: 'El stock debe ser un número entero'
    }
  },
  categoria: {
    type: String,
    required: true,
    enum: ['indumentaria', 'pelotas', 'bebidas', 'accesorios']
  },
  imagen: {
    type: String,
    default: ''
  },
  imagenId: {
    type: String,
    default: ''
  },
  destacado: {
    type: Boolean,
    default: false
  },
  activo: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.model('Product', productSchema);
