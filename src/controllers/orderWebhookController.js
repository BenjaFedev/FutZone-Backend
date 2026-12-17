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

  if (!secret || !signature || !dataId || typeof signature !== 'string') {
    return false;
  }

  const partes = Object.fromEntries(
    signature.split(',').map((parte) => {
      const [clave, valor] = parte.trim().split('=');
      return [clave, valor];
    })
  );

  if (!partes.ts || !partes.v1 || !/^[a-f0-9]{64}$/i.test(partes.v1)) {
    return false;
  }

  const idNormalizado = /^[a-zA-Z0-9]+$/.test(dataId)
    ? dataId.toLowerCase()
    : dataId;
  let manifest = `id:${idNormalizado};`;

  if (requestId) manifest += `request-id:${requestId};`;
  manifest += `ts:${partes.ts};`;

  const hash = createHmac('sha256', secret).update(manifest).digest();
  const recibido = Buffer.from(partes.v1, 'hex');
  return recibido.length === hash.length && timingSafeEqual(recibido, hash);
};

export const processOrderWebhook = async (req, res) => {
  try {
    if (!validarFirma(req)) {
      console.warn('Webhook de Mercado Pago recibido con firma inválida.');
      return res.sendStatus(200);
    }

    const paymentId = req.query['data.id'];
    const respuestaMP = await fetch(
      `https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`,
      { headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` } }
    );

    if (!respuestaMP.ok) {
      console.error('No se pudo consultar el pago en Mercado Pago.', respuestaMP.status);
      return res.sendStatus(200);
    }

    const pago = await respuestaMP.json();
    const orden = await Order.findById(pago.external_reference);

    if (!orden) {
      console.warn('No se encontró la orden local asociada al pago.');
      return res.sendStatus(200);
    }

    if (pago.status === 'approved') {
      const session = await mongoose.startSession();
      try {
        await session.withTransaction(async () => {
          const ordenActual = await Order.findById(orden._id).session(session);
          if (!ordenActual) throw new Error('No se encontró la orden local.');

          if (!ordenActual.stockDescontado) {
            for (const item of ordenActual.items) {
              const resultado = await Product.updateOne(
                { _id: item.producto, stock: { $gte: item.cantidad } },
                { $inc: { stock: -item.cantidad } },
                { session }
              );
              if (resultado.modifiedCount !== 1) {
                throw new Error(`Stock insuficiente para el producto ${item.nombre}.`);
              }
            }

            ordenActual.stockDescontado = true;
            await Cart.findOneAndUpdate(
              { usuario: ordenActual.usuario },
              { $set: { items: [] } },
              { session }
            );
          }

          ordenActual.estado = 'aprobado';
          ordenActual.paymentId = String(pago.id);
          await ordenActual.save({ session });
        });
      } finally {
        await session.endSession();
      }
    } else if (pago.status === 'rejected') {
      await Order.findOneAndUpdate(
        { _id: orden._id, stockDescontado: false },
        { $set: { estado: 'rechazado', paymentId: String(pago.id) } }
      );
    } else if (pago.status === 'cancelled') {
      await Order.findOneAndUpdate(
        { _id: orden._id, stockDescontado: false },
        { $set: { estado: 'cancelado', paymentId: String(pago.id) } }
      );
    } else {
      console.log('Pago aún no terminal:', pago.status, pago.status_detail);
    }

    return res.sendStatus(200);
  } catch (error) {
    console.error('Error procesando webhook de Mercado Pago:', error);
    return res.sendStatus(200);
  }
};
