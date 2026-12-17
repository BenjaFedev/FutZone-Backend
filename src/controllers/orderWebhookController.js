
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

  if (requestId) {
    manifest += `request-id:${requestId};`;
  }

  manifest += `ts:${partes.ts};`;

  const hash = createHmac('sha256', secret).update(manifest).digest();
  const recibido = Buffer.from(partes.v1, 'hex');

  return recibido.length === hash.length &&
    timingSafeEqual(recibido, hash);
};

export const processOrderWebhook = async (req, res) => {
  try {
    console.log('Webhook MP recibido:', {
      tipo: req.query.type,
      dataId: req.query['data.id']
    });

    if (!validarFirma(req)) {
      console.warn('Webhook de Mercado Pago recibido con firma inválida.');
      return res.sendStatus(200);
    }

    const orderIdMP = req.query['data.id'];

    const respuestaMP = await fetch(
      `https://api.mercadopago.com/v1/orders/${encodeURIComponent(orderIdMP)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`
        }
      }
    );

    if (!respuestaMP.ok) {
      console.error(
        'No se pudo consultar la orden en Mercado Pago.',
        respuestaMP.status
      );
      return res.sendStatus(200);
    }

    const datosMP = await respuestaMP.json();

    console.log('Webhook MP - estado de orden:', datosMP.status);
    console.log('Webhook MP - detalle:', datosMP.status_detail);
    console.log(
      'Webhook MP - pagos:',
      JSON.stringify(datosMP.transactions?.payments)
    );
    console.log(
      'Webhook MP - external_reference:',
      datosMP.external_reference
    );

    const ordenExistente = await Order.findOne({
      orderIdMP: String(datosMP.id)
    });

    console.log(
      'Webhook MP - orden local encontrada:',
      Boolean(ordenExistente)
    );
    console.log('Webhook MP - ID de orden MP:', datosMP.id);

    if (!ordenExistente) {
      console.warn('No se encontró una orden local asociada al webhook.');
      return res.sendStatus(200);
    }

    const pago = datosMP.transactions?.payments?.[0];

    const reintentoPendiente =
      (datosMP.status === 'action_required' &&
        datosMP.status_detail === 'waiting_retry') ||
      (pago?.status === 'processing' &&
        pago.status_detail === 'deferred_retry');

    if (datosMP.status === 'processed' || pago?.status === 'processed') {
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

          console.log(
            'Webhook MP - orden aprobada y stock procesado:',
            orden._id.toString()
          );
        });
      } finally {
        await session.endSession();
      }
    } else if (
      datosMP.status === 'failed' ||
      (pago?.status === 'failed' && !reintentoPendiente)
    ) {
      await Order.findOneAndUpdate(
        {
          _id: ordenExistente._id,
          stockDescontado: false
        },
        {
          $set: {
            estado: 'rechazado',
            paymentId: pago?.id?.toString() || null
          }
        }
      );

      console.log(
        'Webhook MP - orden rechazada:',
        ordenExistente._id.toString()
      );
    } else if (
      pago?.status === 'canceled' ||
      datosMP.status === 'canceled'
    ) {
      await Order.findOneAndUpdate(
        {
          _id: ordenExistente._id,
          stockDescontado: false
        },
        {
          $set: {
            estado: 'cancelado',
            paymentId: pago?.id?.toString() || null
          }
        }
      );

      console.log(
        'Webhook MP - orden cancelada:',
        ordenExistente._id.toString()
      );
    } else {
      console.log(
        'Webhook MP - orden sin cambio de estado:',
        datosMP.status,
        datosMP.status_detail
      );
    }

    return res.sendStatus(200);
  } catch (error) {
    console.error('Error procesando webhook de Mercado Pago:', error);
    return res.sendStatus(200);
  }
};
