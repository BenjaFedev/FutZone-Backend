
import mongoose from 'mongoose';
import { CATEGORIAS, TALLES, usaTalles } from '../utils/validaciones.js';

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
    enum: CATEGORIAS
  },
  stockTalles: {
    type: Map,
    of: {
      type: Number,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'El stock de cada talle debe ser un número entero'
      }
    },
    default: undefined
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

productSchema.pre('validate', function () {
  if (!usaTalles(this.categoria)) {
    this.stockTalles = undefined;
    return;
  }

  const stockTalles = {};

  TALLES[this.categoria].forEach((talle) => {
    stockTalles[talle] = Number(this.stockTalles?.get(talle) ?? 0);
  });

  this.stockTalles = stockTalles;
  this.stock = Object.values(stockTalles).reduce((total, cantidad) => total + cantidad, 0);
});

export default mongoose.model('Product', productSchema);
