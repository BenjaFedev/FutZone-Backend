
import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [{
    producto: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    nombre: {
      type: String,
      required: true
    },
    precioUnitario: {
      type: Number,
      required: true,
      min: 0
    },
    cantidad: {
      type: Number,
      required: true,
      min: 1
    },
    imagen: {
      type: String,
      default: ''
    }
  }],
  montoTotal: {
    type: Number,
    required: true,
    min: 0
  },
  estado: {
    type: String,
    enum: ['pendiente', 'aprobado', 'rechazado', 'cancelado'],
    default: 'pendiente'
  },
  orderIdMP: {
    type: String,
    default: null
  },
  paymentId: {
    type: String,
    default: null
  },
  stockDescontado: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

export default mongoose.model('Order', orderSchema);
