
import { randomUUID } from 'node:crypto';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

export const createOrder = async (req, res, next) => {
  let orden;

  try {
    const carrito = await Cart.findOne({
      usuario: req.user._id
    }).populate('items.producto');

    if (!carrito || carrito.items.length === 0) {
      return res.status(400).json({
        mensaje: 'El carrito está vacío.'
      });
    }

    const itemsOrden = [];
    let montoTotal = 0;

    for (const item of carrito.items) {
      const producto = item.producto;

      if (!producto || !producto.activo || producto.stock < item.cantidad) {
        return res.status(409).json({
          mensaje: producto
            ? `La ${producto.nombre} ya no tiene stock suficiente (quedan ${producto.stock}).`
            : 'Uno de los productos del carrito ya no está disponible.'
        });
      }

      itemsOrden.push({
        producto: producto._id,
        nombre: producto.nombre,
        precioUnitario: producto.precio,
        cantidad: item.cantidad,
        imagen: producto.imagen
      });

      montoTotal += producto.precio * item.cantidad;
    }

    orden = await Order.create({
      usuario: req.user._id,
      items: itemsOrden,
      montoTotal,
      estado: 'pendiente'
    });

    const token = process.env.MP_ACCESS_TOKEN;

    if (!token) {
      throw new Error('Falta configurar MP_ACCESS_TOKEN.');
    }

    const respuestaMP = await fetch('https://api.mercadopago.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'X-Idempotency-Key': randomUUID()
      },
      body: JSON.stringify({
        type: 'online',
        processing_mode: 'manual',
        capture_mode: 'automatic_async',
        total_amount: montoTotal.toFixed(2),
        external_reference: orden._id.toString(),
        payer: {
          email: req.user.email
        },
        items: itemsOrden.map((item) => ({
          title: item.nombre,
          quantity: item.cantidad,
          unit_price: item.precioUnitario.toFixed(2)
        })),
        config: {
          online: {
            success_url: process.env.MP_SUCCESS_URL,
            pending_url: process.env.MP_PENDING_URL,
            failure_url: process.env.MP_FAILURE_URL,
            auto_return: 'approved',
            retries: {
              allowed: process.env.MP_RETRIES_ALLOWED === 'true'
            }
          }
        }
      })
    });

    const datosMP = await respuestaMP.json();

    if (!respuestaMP.ok || !datosMP.checkout_url || !datosMP.id) {
      throw new Error(
        datosMP.message || 'No se pudo crear la orden en Mercado Pago.'
      );
    }

    orden.orderIdMP = datosMP.id;
    await orden.save();

    return res.status(201).json({
      mensaje: 'Orden creada correctamente.',
      orden,
      checkout_url: datosMP.checkout_url
    });
  } catch (error) {
    if (orden?._id) {
      await Order.findByIdAndDelete(orden._id).catch(() => {});
    }

    if (error.message?.includes('Mercado Pago')) {
      return res.status(502).json({
        mensaje: error.message
      });
    }

    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const ordenes = await Order.find({
      usuario: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      ordenes
    });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const { estado, desde, hasta } = req.query;
    const filtros = {};

    const estadosPermitidos = [
      'pendiente',
      'aprobado',
      'rechazado',
      'cancelado'
    ];

    if (estado) {
      if (!estadosPermitidos.includes(estado)) {
        return res.status(400).json({
          mensaje: 'El estado indicado no es válido.'
        });
      }

      filtros.estado = estado;
    }

    if (desde || hasta) {
      const fechaDesde = desde ? new Date(desde) : null;
      const fechaHasta = hasta ? new Date(hasta) : null;

      if (
        (fechaDesde && Number.isNaN(fechaDesde.getTime())) ||
        (fechaHasta && Number.isNaN(fechaHasta.getTime()))
      ) {
        return res.status(400).json({
          mensaje: 'Las fechas indicadas no son válidas.'
        });
      }

      if (desde && /^\d{4}-\d{2}-\d{2}$/.test(desde)) {
        fechaDesde.setUTCHours(0, 0, 0, 0);
      }

      if (hasta && /^\d{4}-\d{2}-\d{2}$/.test(hasta)) {
        fechaHasta.setUTCHours(23, 59, 59, 999);
      }

      if (fechaDesde && fechaHasta && fechaDesde > fechaHasta) {
        return res.status(400).json({
          mensaje: 'La fecha desde no puede ser posterior a la fecha hasta.'
        });
      }

      filtros.createdAt = {};

      if (fechaDesde) {
        filtros.createdAt.$gte = fechaDesde;
      }

      if (fechaHasta) {
        filtros.createdAt.$lte = fechaHasta;
      }
    }

    const ordenes = await Order.find(filtros)
      .populate('usuario', 'nombre apellido email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      ordenes
    });
  } catch (error) {
    next(error);
  }
};
