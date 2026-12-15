
import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

const obtenerCarrito = async (usuarioId) => {
  let carrito = await Cart.findOne({ usuario: usuarioId });

  if (!carrito) {
    carrito = await Cart.create({
      usuario: usuarioId,
      items: []
    });
  }

  await carrito.populate('items.producto', 'nombre precio stock imagen categoria');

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

    const carrito = await Cart.findOne({ usuario: req.user._id }) ||
      await Cart.create({ usuario: req.user._id, items: [] });

    const itemExistente = carrito.items.find(
      (item) => item.producto.toString() === productoId
    );

    const cantidadFinal = itemExistente
      ? itemExistente.cantidad + cantidad
      : cantidad;

    if (cantidadFinal > producto.stock) {
      return res.status(400).json({
        mensaje: 'Stock insuficiente.'
      });
    }

    if (itemExistente) {
      itemExistente.cantidad = cantidadFinal;
    } else {
      carrito.items.push({
        producto: productoId,
        cantidad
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

    if (cantidad > producto.stock) {
      return res.status(400).json({
        mensaje: 'Stock insuficiente.'
      });
    }

    const carrito = await Cart.findOne({ usuario: req.user._id });

    if (!carrito) {
      return res.status(404).json({
        mensaje: 'Carrito no encontrado.'
      });
    }

    const item = carrito.items.find(
      (elemento) => elemento.producto.toString() === productoId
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
      (item) => item.producto.toString() !== productoId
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
