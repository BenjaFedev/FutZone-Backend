import 'dotenv/config';
import dns from 'node:dns';

dns.setServers(['8.8.8.8', '1.1.1.1']);

const { default: mongoose } = await import('mongoose');
const { default: Order } = await import('./src/models/Order.js');

await mongoose.connect(process.env.MONGO_URI);

const ordenes = await Order.find(
  { estado: 'pendiente' },
  {
    _id: 1,
    orderIdMP: 1,
    montoTotal: 1,
    estado: 1,
    stockDescontado: 1,
    createdAt: 1
  }
).lean();

console.log(JSON.stringify(ordenes, null, 2));

await mongoose.disconnect();