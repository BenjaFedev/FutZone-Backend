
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
            auto_return: 'approved'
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
