import 'dotenv/config';
import dns from 'node:dns';

dns.setServers(['8.8.8.8', '1.1.1.1']);

const { default: mongoose } = await import('mongoose');
const { default: Order } = await import('./src/models/Order.js');

await mongoose.connect(process.env.MONGO_URI);

const ordenes = await Order.find(
  { estado: 'pendiente' },
  { orderIdMP: 1, montoTotal: 1, createdAt: 1 }
).lean();

for (const orden of ordenes) {
  try {
    const respuesta = await fetch(
      `https://api.mercadopago.com/v1/orders/${orden.orderIdMP}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`
        }
      }
    );

    const datos = await respuesta.json();

    console.log(JSON.stringify({
      mongoId: orden._id,
      orderIdMP: orden.orderIdMP,
      montoLocal: orden.montoTotal,
      statusHTTP: respuesta.status,
      statusMP: datos.status,
      statusDetailMP: datos.status_detail,
      totalMP: datos.total_amount,
      totalPagadoMP: datos.total_paid_amount,
      errorMP: datos.message
    }, null, 2));
  } catch (error) {
    console.log(orden.orderIdMP, error.message);
  }
}

await mongoose.disconnect();