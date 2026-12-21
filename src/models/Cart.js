import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  items: [{ producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }, cantidad: { type: Number, required: true, min: 1 }, talle: { type: String, default: null } }]
}, { timestamps: true });

export default mongoose.model('Cart', cartSchema);
