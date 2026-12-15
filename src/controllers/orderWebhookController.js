
import { createHmac, timingSafeEqual } from 'node:crypto';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';

const validarFirma = (req) => {
  const secret = process.env.MP_WEBHOOK_SECRET;
  const signature = req.headers['x-signature'];
  const requestId = req.headers['x-request-id'];
  const dataId = req.query['data.id'];

  if (!secret || !signature || !dataId) {
    return false;
  }

  const partes = Object.fromEntries(
    signature.split(',').map((parte) => {
      const [clave, valor] = parte.trim().split('=');
      return [clave, valor];
    })
  );

  if (!partes.ts || !partes.v1) {
    return false;
  }

  let manifest = `id:${dataId};`;

  if (requestId) {
    manifest += `request-id:${requestId};`;
  }

  manifest += `ts:${partes.ts};`;

  const hash = createHmac('sha256', secret)
    .update(manifest)
    .digest('hex');

  const recibido = Buffer.from(partes.v1);
  const calculado = Buffer.from(hash);

  return recibido.length === calculado.length &&
    timingSafeEqual(recibido, calculado);
};

export const processOrderWebhook = async (req, res) => {
  if (!validarFirma(req)) {
    return res.sendStatus(401);
  }

  const orderIdMP = req.query['data.id'];

  try {
    const respuestaMP = await fetch(
      `https://api.mercadopago.com/v1/orders/${encodeURIComponent(orderIdMP)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`
        }
      }
    );

    if (!respuestaMP.ok) {
      return res.sendStatus(500);
    }

    const datosMP = await respuestaMP.json();

    const ordenExistente = await Order.findOne({
      orderIdMP: datosMP.id
    });

    if (!ordenExistente) {
      return res.sendStatus(200);
    }

    const pago = datosMP.transactions?.payments?.[0];

    if (datosMP.status === 'processed') {
      const session = await mongoose.startSession();

      try {
        await session.withTransaction(async () => {
          const orden = await Order.findOne({
            _id: ordenExistente._id
          }).session(session);

          if (!orden) {
            throw new Error('No se encontró la orden local.');
          }

          if (!orden.stockDescontado) {
            for (const item of orden.items) {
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

            orden.stockDescontado = true;

            await Cart.findOneAndUpdate(
              { usuario: orden.usuario },
              { $set: { items: [] } },
              { session }
            );
          }

          orden.estado = 'aprobado';
          orden.paymentId = pago?.id?.toString() || null;

          await orden.save({ session });
        });
      } finally {
        await session.endSession();
      }
    } else if (datosMP.status === 'failed' || datosMP.status === 'canceled') {
      await Order.findOneAndUpdate(
        {
          _id: ordenExistente._id,
          stockDescontado: false
        },
        {
          $set: {
            estado: datosMP.status === 'failed' ? 'rechazado' : 'cancelado',
            paymentId: pago?.id?.toString() || null
          }
        }
      );
    }

    return res.sendStatus(200);
  } catch (error) {
    console.error('Error procesando webhook de Mercado Pago:', error);
    return res.sendStatus(500);
  }
};
