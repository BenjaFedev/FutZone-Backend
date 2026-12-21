
import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  checkoutRequestId: {
    type: String,
    default: null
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
    talle: {
      type: String,
      default: null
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
  },
  incidentesPago: [{
    tipo: {
      type: String,
      required: true
    },
    paymentId: {
      type: String,
      default: null
    },
    collectorId: {
      type: String,
      default: null
    },
    monto: {
      type: Number,
      default: null
    },
    moneda: {
      type: String,
      default: null
    },
    detalle: {
      type: String,
      default: ''
    },
    fecha: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

orderSchema.index(
  { usuario: 1, checkoutRequestId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      checkoutRequestId: { $type: 'string' }
    }
  }
);

orderSchema.index(
  { paymentId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      paymentId: { $type: 'string' }
    }
  }
);

export default mongoose.model('Order', orderSchema);
