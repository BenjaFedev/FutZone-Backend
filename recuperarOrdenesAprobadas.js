import 'dotenv/config';
import dns from 'node:dns';

dns.setServers(['8.8.8.8', '1.1.1.1']);

const { default: mongoose } = await import('mongoose');
const { default: Order } = await import('./src/models/Order.js');
const { default: Product } = await import('./src/models/Product.js');

const ordenesARecuperar = [
  '6b23709b2b2f29bafcc8c0dd',
  '6b237844325f87261aee4802'
];

await mongoose.connect(process.env.MONGO_URI);

try {
  for (const mongoId of ordenesARecuperar) {
    const orden = await Order.findOne({
      _id: mongoId,
      estado: 'pendiente',
      stockDescontado: false
    });

    if (!orden) {
      console.log(`Orden ${mongoId}: no está pendiente o ya descontó stock.`);
      continue;
    }

    const respuestaMP = await fetch(
      `https://api.mercadopago.com/v1/orders/${encodeURIComponent(orden.orderIdMP)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`
        }
      }
    );

    if (!respuestaMP.ok) {
      console.log(`Orden ${mongoId}: error consultando MP (${respuestaMP.status}).`);
      continue;
    }

    const datosMP = await respuestaMP.json();
    const pago = datosMP.transactions?.payments?.[0];

    const montoMP = Number(datosMP.total_paid_amount);
    const montoLocal = Number(orden.montoTotal);

    if (
      datosMP.id !== orden.orderIdMP ||
      datosMP.status !== 'processed' ||
      datosMP.status_detail !== 'accredited' ||
      montoMP !== montoLocal
    ) {
      console.log(`Orden ${mongoId}: no cumple las condiciones de recuperación.`);
      continue;
    }

    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        const ordenActual = await Order.findOne({
          _id: mongoId,
          estado: 'pendiente',
          stockDescontado: false
        }).session(session);

        if (!ordenActual) {
          throw new Error('La orden cambió antes de procesarse.');
        }

        for (const item of ordenActual.items) {
          const resultado = await Product.updateOne(
            {
              _id: item.producto,
              stock: { $gte: item.cantidad }
            },
            {
              $inc: { stock: -item.cantidad }
            },
            { session }
          );

          if (resultado.modifiedCount !== 1) {
            throw new Error(
              `Stock insuficiente para el producto ${item.nombre}.`
            );
          }
        }

        ordenActual.stockDescontado = true;
        ordenActual.estado = 'aprobado';
        ordenActual.paymentId = pago?.id?.toString() || null;

        await ordenActual.save({ session });
      });

      console.log(`Orden ${mongoId}: recuperada y stock descontado.`);
    } finally {
      await session.endSession();
    }
  }
} finally {
  await mongoose.disconnect();
}