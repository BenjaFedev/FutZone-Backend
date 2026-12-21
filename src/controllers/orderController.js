
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { stockDelTalle } from '../utils/validaciones.js';

const MP_PREFERENCES_URL = 'https://api.mercadopago.com/checkout/preferences';

const obtenerTokenMP = () => {
  const token = process.env.MP_ACCESS_TOKEN;

  if (!token) {
    throw new Error('Falta configurar MP_ACCESS_TOKEN.');
  }

  return token;
};

const obtenerUrlValida = (valor) => {
  if (!valor) {
    return null;
  }

  try {
    const url = new URL(valor);

    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
};

const consultarPreferencia = async (preferenceId) => {
  const respuesta = await fetch(
    `${MP_PREFERENCES_URL}/${encodeURIComponent(preferenceId)}`,
    {
      headers: {
        Authorization: `Bearer ${obtenerTokenMP()}`
      },
      signal: AbortSignal.timeout(10000)
    }
  );

  if (respuesta.status === 404) {
    return null;
  }

  if (!respuesta.ok) {
    throw new Error(
      `Mercado Pago respondió ${respuesta.status} al consultar la preferencia.`
    );
  }

  return respuesta.json();
};

const buscarPreferenciaPorOrden = async (orderId) => {
  const url = new URL(`${MP_PREFERENCES_URL}/search`);

  url.searchParams.set('external_reference', String(orderId));
  url.searchParams.set('limit', '20');

  const respuesta = await fetch(url, {
    headers: {
      Authorization: `Bearer ${obtenerTokenMP()}`
    },
    signal: AbortSignal.timeout(10000)
  });

  if (!respuesta.ok) {
    throw new Error(
      `Mercado Pago respondió ${respuesta.status} al buscar preferencias.`
    );
  }

  const datos = await respuesta.json();

  const preferencias = Array.isArray(datos.elements)
    ? datos.elements
    : Array.isArray(datos.results)
      ? datos.results
      : [];

  const preferenciaEncontrada = preferencias.find(
    (preferencia) =>
      String(preferencia.external_reference) === String(orderId) &&
      preferencia.id
  );

  if (!preferenciaEncontrada) {
    return null;
  }

  const preferenciaCompleta = await consultarPreferencia(
    preferenciaEncontrada.id
  );

  if (
    !preferenciaCompleta ||
    String(preferenciaCompleta.external_reference) !== String(orderId) ||
    !preferenciaCompleta.init_point
  ) {
    return null;
  }

  return preferenciaCompleta;
};

const recuperarPreferencia = async (orden) => {
  if (orden.orderIdMP) {
    const preferencia = await consultarPreferencia(orden.orderIdMP);

    if (
      preferencia &&
      preferencia.init_point &&
      String(preferencia.external_reference) === String(orden._id)
    ) {
      return preferencia;
    }
  }

  const preferenciaExistente = await buscarPreferenciaPorOrden(orden._id);

  if (preferenciaExistente) {
    orden.orderIdMP = String(preferenciaExistente.id);
    await orden.save();

    return preferenciaExistente;
  }

  return null;
};

const crearPreferenciaMP = async (orden, email) => {
  const successUrl = obtenerUrlValida(process.env.MP_SUCCESS_URL);
  const pendingUrl = obtenerUrlValida(process.env.MP_PENDING_URL);
  const failureUrl = obtenerUrlValida(process.env.MP_FAILURE_URL);
  const notificationUrl = obtenerUrlValida(process.env.MP_WEBHOOK_URL);

  if (!successUrl) {
    throw new Error(
      'MP_SUCCESS_URL falta o no contiene una URL válida.'
    );
  }

  const backUrls = {
    success: successUrl,
    ...(pendingUrl ? { pending: pendingUrl } : {}),
    ...(failureUrl ? { failure: failureUrl } : {})
  };

  const usarAutoReturn =
    successUrl.startsWith('https://') &&
    !successUrl.includes('localhost') &&
    !successUrl.includes('127.0.0.1');

  const cuerpoPreferencia = {
    external_reference: orden._id.toString(),
    payer: {
      email
    },
    items: orden.items.map((item) => ({
      title: item.talle ? `${item.nombre} (Talle ${item.talle})` : item.nombre,
      quantity: item.cantidad,
      unit_price: item.precioUnitario,
      currency_id: 'ARS',
      ...(item.imagen && /^https?:\/\//i.test(item.imagen)
        ? { picture_url: item.imagen }
        : {})
    })),
    back_urls: backUrls,
    ...(usarAutoReturn ? { auto_return: 'approved' } : {}),
    ...(notificationUrl ? { notification_url: notificationUrl } : {})
  };

  const respuesta = await fetch(MP_PREFERENCES_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${obtenerTokenMP()}`
    },
    body: JSON.stringify(cuerpoPreferencia),
    signal: AbortSignal.timeout(15000)
  });

  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok || !datos.id || !datos.init_point) {
    throw new Error(
      datos.message ||
      `No se pudo crear la preferencia de Mercado Pago (${respuesta.status}).`
    );
  }

  orden.orderIdMP = String(datos.id);
  await orden.save();

  return datos;
};

const responderCheckout = (res, orden, preferencia, status = 200) => {
  return res.status(status).json({
    mensaje: 'Checkout disponible.',
    orden,
    checkout_url: preferencia.init_point
  });
};

export const createOrder = async (req, res, next) => {
  let orden;

  try {
    const checkoutRequestId = req.body?.checkoutRequestId;

    if (
      typeof checkoutRequestId !== 'string' ||
      !/^[a-f0-9-]{36}$/i.test(checkoutRequestId)
    ) {
      return res.status(400).json({
        mensaje: 'Falta un checkoutRequestId válido para iniciar el checkout.'
      });
    }

    orden = await Order.findOne({
      usuario: req.user._id,
      checkoutRequestId
    });

    if (orden) {
      if (orden.estado === 'aprobado' || orden.stockDescontado) {
        return res.status(409).json({
          mensaje: 'Esta compra ya fue pagada.',
          ordenId: orden._id
        });
      }

      if (orden.estado !== 'pendiente') {
        return res.status(409).json({
          mensaje: 'Esta orden ya no está pendiente. Iniciá un nuevo checkout.',
          ordenId: orden._id
        });
      }

      const preferenciaRecuperada = await recuperarPreferencia(orden);

      if (preferenciaRecuperada) {
        return responderCheckout(
          res,
          orden,
          preferenciaRecuperada
        );
      }

      const preferencia = await crearPreferenciaMP(
        orden,
        req.user.email
      );

      return responderCheckout(
        res,
        orden,
        preferencia
      );
    }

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

      const stockDisponible = producto ? stockDelTalle(producto, item.talle) : 0;

      if (!producto || !producto.activo || stockDisponible < item.cantidad) {
        return res.status(409).json({
          mensaje: producto
            ? `${producto.nombre}${item.talle ? ` talle ${item.talle}` : ''} ya no tiene stock suficiente (quedan ${stockDisponible}).`
            : 'Uno de los productos del carrito ya no está disponible.'
        });
      }

      itemsOrden.push({
        producto: producto._id,
        nombre: producto.nombre,
        precioUnitario: producto.precio,
        cantidad: item.cantidad,
        talle: item.talle || null,
        imagen: producto.imagen
      });

      montoTotal += producto.precio * item.cantidad;
    }

    try {
      orden = await Order.create({
        usuario: req.user._id,
        checkoutRequestId,
        items: itemsOrden,
        montoTotal,
        estado: 'pendiente'
      });
    } catch (error) {
      if (error.code === 11000) {
        orden = await Order.findOne({
          usuario: req.user._id,
          checkoutRequestId
        });

        if (!orden) {
          throw error;
        }

        const preferenciaRecuperada = await recuperarPreferencia(orden);

        if (preferenciaRecuperada) {
          return responderCheckout(
            res,
            orden,
            preferenciaRecuperada
          );
        }
      } else {
        throw error;
      }
    }

    const preferencia = await crearPreferenciaMP(
      orden,
      req.user.email
    );

    return responderCheckout(
      res,
      orden,
      preferencia,
      201
    );
  } catch (error) {
    console.error(
      'Error iniciando o recuperando checkout de FutZone:',
      error
    );

    if (orden?._id) {
      return res.status(502).json({
        mensaje:
          'No se pudo confirmar el checkout. La orden quedó pendiente; reintentá con el mismo checkoutRequestId para recuperarla.',
        ordenId: orden._id
      });
    }

    if (
      error.message?.includes('Mercado Pago') ||
      error.message?.includes('MP_ACCESS_TOKEN') ||
      error.message?.includes('MP_SUCCESS_URL')
    ) {
      return res.status(502).json({
        mensaje: error.message
      });
    }

    return next(error);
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
