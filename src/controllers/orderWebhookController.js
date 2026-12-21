import { createHmac, timingSafeEqual } from 'node:crypto';
import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';

const MP_COLLECTOR_ID = process.env.MP_COLLECTOR_ID;

const validarFirma = (req) => {
  const secret = process.env.MP_WEBHOOK_SECRET;
  const signature = req.headers['x-signature'];
  const requestId = req.headers['x-request-id'];
  const dataId = req.query['data.id'];

  if (
    !secret ||
    !signature ||
    !dataId ||
    typeof signature !== 'string'
  ) {
    return false;
  }

  const partes = Object.fromEntries(
    signature.split(',').map((parte) => {
      const [clave, valor] = parte.trim().split('=');
      return [clave, valor];
    })
  );

  if (
    !partes.ts ||
    !partes.v1 ||
    !/^[a-f0-9]{64}$/i.test(partes.v1)
  ) {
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

  const hash = createHmac('sha256', secret)
    .update(manifest)
    .digest();

  const recibido = Buffer.from(partes.v1, 'hex');

  return (
    recibido.length === hash.length &&
    timingSafeEqual(recibido, hash)
  );
};

const consultarPago = async (paymentId) => {
  const token = process.env.MP_ACCESS_TOKEN;

  if (!token) {
    throw new Error('Falta configurar MP_ACCESS_TOKEN.');
  }

  const respuestaMP = await fetch(
    `https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      },
      signal: AbortSignal.timeout(10000)
    }
  );

  if (!respuestaMP.ok) {
    throw new Error(
      `Mercado Pago respondió ${respuestaMP.status} al consultar el pago.`
    );
  }

  return respuestaMP.json();
};

const registrarIncidente = async (
  ordenId,
  tipo,
  pago,
  detalle
) => {
  await Order.findByIdAndUpdate(
    ordenId,
    {
      $push: {
        incidentesPago: {
          tipo,
          paymentId: pago?.id != null ? String(pago.id) : null,
          collectorId: pago?.collector_id != null
            ? String(pago.collector_id)
            : null,
          monto: Number.isFinite(Number(pago?.transaction_amount))
            ? Number(pago.transaction_amount)
            : null,
          moneda: pago?.currency_id || null,
          detalle,
          fecha: new Date()
        }
      }
    }
  );
};

const procesarPagoAprobado = async (pago, orden) => {
  const paymentId = String(pago.id);
  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(async () => {
      const ordenActual = await Order.findById(orden._id).session(session);

      if (!ordenActual) {
        throw new Error('La orden local no existe.');
      }

      const pagoAsociado = await Order.findOne({
        paymentId
      }).session(session);

      if (
        pagoAsociado &&
        String(pagoAsociado._id) !== String(ordenActual._id)
      ) {
        ordenActual.incidentesPago.push({
          tipo: 'pago_asociado_a_otra_orden',
          paymentId,
          collectorId: String(pago.collector_id),
          monto: Number(pago.transaction_amount),
          moneda: pago.currency_id,
          detalle: `El pago ya está asociado a la orden ${pagoAsociado._id}.`,
          fecha: new Date()
        });

        await ordenActual.save({ session });

        return 'pago_duplicado';
      }

      if (
        ordenActual.stockDescontado &&
        ordenActual.paymentId === paymentId
      ) {
        return 'pago_ya_procesado';
      }

      if (
        ordenActual.stockDescontado ||
        (
          ordenActual.estado === 'aprobado' &&
          ordenActual.paymentId &&
          ordenActual.paymentId !== paymentId
        )
      ) {
        ordenActual.incidentesPago.push({
          tipo: 'pago_aprobado_duplicado',
          paymentId,
          collectorId: String(pago.collector_id),
          monto: Number(pago.transaction_amount),
          moneda: pago.currency_id,
          detalle: `La orden ya tiene un pago procesado: ${ordenActual.paymentId}.`,
          fecha: new Date()
        });

        await ordenActual.save({ session });

        return 'pago_duplicado';
      }

      if (ordenActual.estado === 'cancelado') {
        ordenActual.incidentesPago.push({
          tipo: 'pago_aprobado_orden_cancelada',
          paymentId,
          collectorId: String(pago.collector_id),
          monto: Number(pago.transaction_amount),
          moneda: pago.currency_id,
          detalle: 'Pago aprobado recibido para una orden cancelada. Requiere revisión y posible reembolso.',
          fecha: new Date()
        });

        await ordenActual.save({ session });

        return 'orden_cancelada';
      }

      for (const item of ordenActual.items) {
        const filtro = {
          _id: item.producto,
          activo: true,
          stock: { $gte: item.cantidad }
        };

        const descuento = { stock: -item.cantidad };

        if (item.talle) {
          filtro[`stockTalles.${item.talle}`] = { $gte: item.cantidad };
          descuento[`stockTalles.${item.talle}`] = -item.cantidad;
        }

        const resultado = await Product.updateOne(
          filtro,
          { $inc: descuento },
          { session }
        );

        if (resultado.modifiedCount !== 1) {
          throw new Error(
            `Stock insuficiente para ${item.nombre}. Orden ${ordenActual._id}, pago ${paymentId}.`
          );
        }
      }

      await Cart.findOneAndUpdate(
        { usuario: ordenActual.usuario },
        { $set: { items: [] } },
        { session }
      );

      ordenActual.estado = 'aprobado';
      ordenActual.paymentId = paymentId;
      ordenActual.stockDescontado = true;

      await ordenActual.save({ session });

      return 'pago_procesado';
    });
  } finally {
    await session.endSession();
  }
};

export const processOrderWebhook = async (req, res) => {
  try {
    if (req.query.id && req.query.topic) {
      return res.sendStatus(200);
    }

    const tipo = req.query.type || req.body?.type;

    if (tipo && tipo !== 'payment') {
      return res.sendStatus(200);
    }

    if (!validarFirma(req)) {
      console.warn('Webhook MP rechazado: firma inválida.');
      return res.sendStatus(401);
    }

    const paymentId = req.query['data.id'];

    if (!/^\d+$/.test(String(paymentId))) {
      return res.sendStatus(400);
    }

    if (!MP_COLLECTOR_ID) {
      throw new Error('Falta configurar MP_COLLECTOR_ID.');
    }

    const pago = await consultarPago(paymentId);

    if (String(pago.id) !== String(paymentId)) {
      console.error('El ID consultado no coincide con el pago recibido.');
      return res.sendStatus(400);
    }

    if (!pago.external_reference) {
      console.warn('Pago MP sin external_reference.');
      return res.sendStatus(200);
    }

    if (!mongoose.isValidObjectId(pago.external_reference)) {
      console.warn('Pago MP con referencia local inválida.');
      return res.sendStatus(200);
    }

    const orden = await Order.findById(pago.external_reference);

    if (!orden) {
      console.error(
        `No existe la orden local asociada al pago ${paymentId}.`
      );
      return res.sendStatus(200);
    }

    if (
      String(pago.collector_id) !== String(MP_COLLECTOR_ID)
    ) {
      await registrarIncidente(
        orden._id,
        'collector_id_incorrecto',
        pago,
        `La cuenta receptora del pago no coincide con la configurada.`
      );

      console.error(
        `Collector incorrecto para orden ${orden._id}, pago ${paymentId}.`
      );

      return res.sendStatus(200);
    }

    if (
      !Number.isFinite(Number(pago.transaction_amount)) ||
      Math.round(Number(pago.transaction_amount) * 100) !==
        Math.round(Number(orden.montoTotal) * 100)
    ) {
      await registrarIncidente(
        orden._id,
        'monto_incorrecto',
        pago,
        'El importe del pago no coincide con el importe de la orden.'
      );

      console.error(
        `Monto incorrecto para orden ${orden._id}, pago ${paymentId}.`
      );

      return res.sendStatus(200);
    }

    if (pago.currency_id !== 'ARS') {
      await registrarIncidente(
        orden._id,
        'moneda_incorrecta',
        pago,
        'La moneda del pago no es ARS.'
      );

      console.error(
        `Moneda incorrecta para orden ${orden._id}, pago ${paymentId}.`
      );

      return res.sendStatus(200);
    }

    if (pago.status === 'approved') {
      const resultado = await procesarPagoAprobado(pago, orden);

      if (
        resultado === 'pago_duplicado' ||
        resultado === 'orden_cancelada'
      ) {
        console.error(
          `Incidente de pago: ${resultado}. Orden ${orden._id}, pago ${paymentId}.`
        );
      }
    } else if (
      ['rejected', 'cancelled'].includes(pago.status) &&
      !orden.stockDescontado &&
      orden.estado !== 'aprobado'
    ) {
      await Order.findOneAndUpdate(
        {
          _id: orden._id,
          stockDescontado: false,
          estado: { $ne: 'aprobado' }
        },
        {
          $set: {
            estado: pago.status === 'rejected'
              ? 'rechazado'
              : 'cancelado',
            paymentId
          }
        }
      );
    } else {
      console.log(
        'Pago MP sin estado terminal:',
        pago.status,
        pago.status_detail
      );
    }

    return res.sendStatus(200);
  } catch (error) {
    console.error('Error procesando webhook de Mercado Pago:', error);
    return res.sendStatus(500);
  }
};