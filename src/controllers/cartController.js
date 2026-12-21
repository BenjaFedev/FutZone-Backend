
import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { TALLES, usaTalles, stockDelTalle } from '../utils/validaciones.js';

const mismoItem = (item, productoId, talle) => {
  return item.producto.toString() === productoId && (item.talle || null) === (talle || null);
};

const validarTalle = (producto, talle) => {
  if (!usaTalles(producto.categoria)) return null;

  if (!talle) return 'Elegí un talle.';

  if (!TALLES[producto.categoria].includes(talle)) return 'El talle elegido no es válido.';

  return null;
};

const obtenerCarrito = async (usuarioId) => {
  let carrito = await Cart.findOne({ usuario: usuarioId });

  if (!carrito) {
    carrito = await Cart.create({
      usuario: usuarioId,
      items: []
    });
  }

  await carrito.populate('items.producto', 'nombre precio stock stockTalles imagen categoria');

  const total = carrito.items.reduce((acumulado, item) => {
    if (!item.producto) return acumulado;
    return acumulado + item.producto.precio * item.cantidad;
  }, 0);

  return { carrito, total };
};

export const getCart = async (req, res, next) => {
  try {
    const resultado = await obtenerCarrito(req.user._id);

    return res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
};

export const addCartItem = async (req, res, next) => {
  try {
    const { productoId, cantidad } = req.body;
    const talle = req.body.talle || null;

    if (!mongoose.isValidObjectId(productoId)) {
      return res.status(400).json({
        mensaje: 'El ID del producto no es válido.'
      });
    }

    if (!Number.isInteger(cantidad) || cantidad < 1) {
      return res.status(400).json({
        mensaje: 'La cantidad debe ser un número entero mayor a cero.'
      });
    }

    const producto = await Product.findOne({
      _id: productoId,
      activo: true
    });

    if (!producto) {
      return res.status(404).json({
        mensaje: 'Producto no encontrado.'
      });
    }

    const errorTalle = validarTalle(producto, talle);

    if (errorTalle) {
      return res.status(400).json({
        mensaje: errorTalle
      });
    }

    const talleFinal = usaTalles(producto.categoria) ? talle : null;

    const carrito = await Cart.findOne({ usuario: req.user._id }) ||
      await Cart.create({ usuario: req.user._id, items: [] });

    const itemExistente = carrito.items.find(
      (item) => mismoItem(item, productoId, talleFinal)
    );

    const cantidadFinal = itemExistente
      ? itemExistente.cantidad + cantidad
      : cantidad;

    const stockDisponible = stockDelTalle(producto, talleFinal);

    if (cantidadFinal > stockDisponible) {
      return res.status(400).json({
        mensaje: talleFinal
          ? `Stock insuficiente en talle ${talleFinal} (quedan ${stockDisponible}).`
          : 'Stock insuficiente.'
      });
    }

    if (itemExistente) {
      itemExistente.cantidad = cantidadFinal;
    } else {
      carrito.items.push({
        producto: productoId,
        cantidad,
        talle: talleFinal
      });
    }

    await carrito.save();

    const resultado = await obtenerCarrito(req.user._id);

    return res.status(200).json({
      mensaje: 'Producto agregado al carrito correctamente.',
      ...resultado
    });
  } catch (error) {
    next(error);
  }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const { productoId } = req.params;
    const { cantidad } = req.body;
    const talle = req.body.talle || null;

    if (!mongoose.isValidObjectId(productoId)) {
      return res.status(400).json({
        mensaje: 'El ID del producto no es válido.'
      });
    }

    if (!Number.isInteger(cantidad) || cantidad < 1) {
      return res.status(400).json({
        mensaje: 'La cantidad debe ser un número entero mayor a cero.'
      });
    }

    const producto = await Product.findOne({
      _id: productoId,
      activo: true
    });

    if (!producto) {
      return res.status(404).json({
        mensaje: 'Producto no encontrado.'
      });
    }

    const stockDisponible = stockDelTalle(producto, talle);

    if (cantidad > stockDisponible) {
      return res.status(400).json({
        mensaje: talle
          ? `Stock insuficiente en talle ${talle} (quedan ${stockDisponible}).`
          : 'Stock insuficiente.'
      });
    }

    const carrito = await Cart.findOne({ usuario: req.user._id });

    if (!carrito) {
      return res.status(404).json({
        mensaje: 'Carrito no encontrado.'
      });
    }

    const item = carrito.items.find(
      (elemento) => mismoItem(elemento, productoId, talle)
    );

    if (!item) {
      return res.status(404).json({
        mensaje: 'El producto no está en el carrito.'
      });
    }

    item.cantidad = cantidad;
    await carrito.save();

    const resultado = await obtenerCarrito(req.user._id);

    return res.status(200).json({
      mensaje: 'Cantidad actualizada correctamente.',
      ...resultado
    });
  } catch (error) {
    next(error);
  }
};

export const removeCartItem = async (req, res, next) => {
  try {
    const { productoId } = req.params;
    const talle = req.query.talle || null;

    if (!mongoose.isValidObjectId(productoId)) {
      return res.status(400).json({
        mensaje: 'El ID del producto no es válido.'
      });
    }

    const carrito = await Cart.findOne({ usuario: req.user._id });

    if (!carrito) {
      return res.status(404).json({
        mensaje: 'Carrito no encontrado.'
      });
    }

    const cantidadAnterior = carrito.items.length;

    carrito.items = carrito.items.filter(
      (item) => !mismoItem(item, productoId, talle)
    );

    if (carrito.items.length === cantidadAnterior) {
      return res.status(404).json({
        mensaje: 'El producto no está en el carrito.'
      });
    }

    await carrito.save();

    const resultado = await obtenerCarrito(req.user._id);

    return res.status(200).json({
      mensaje: 'Producto eliminado del carrito correctamente.',
      ...resultado
    });
  } catch (error) {
    next(error);
  }
};

export const clearCart = async (req, res, next) => {
  try {
    const carrito = await Cart.findOne({ usuario: req.user._id });

    if (!carrito) {
      return res.status(404).json({
        mensaje: 'Carrito no encontrado.'
      });
    }

    carrito.items = [];
    await carrito.save();

    const resultado = await obtenerCarrito(req.user._id);

    return res.status(200).json({
      mensaje: 'Carrito vaciado correctamente.',
      ...resultado
    });
  } catch (error) {
    next(error);
  }
};
