
import cloudinary from '../config/cloudinary.js';
import Product from '../models/Product.js';
import { usaTalles } from '../utils/validaciones.js';

const prepararDatos = (body) => {
  const datos = { ...body };

  if (usaTalles(datos.categoria)) {
    delete datos.stock;
  } else {
    delete datos.stockTalles;
  }

  return datos;
};

const subirImagen = (archivo) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'futzone/productos', resource_type: 'image' },
      (error, resultado) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(resultado);
      }
    );

    stream.end(archivo.buffer);
  });
};

const eliminarImagen = async (imagenId) => {
  if (imagenId) {
    await cloudinary.uploader.destroy(imagenId);
  }
};

export const getProducts = async (req, res, next) => {
  try {
    const { categoria, q, destacado, orden } = req.query;
    const filtros = { activo: true };

    if (categoria) filtros.categoria = categoria;
    if (q) filtros.nombre = { $regex: q, $options: 'i' };
    if (destacado === 'true') filtros.destacado = true;

    let consulta = Product.find(filtros);

    if (orden === 'precio_asc') {
      consulta = consulta.sort({ precio: 1 });
    }

    const productos = await consulta;

    return res.status(200).json({ productos });
  } catch (error) {
    next(error);
  }
};

// Listado administrativo: incluye productos activos e inactivos.
export const getAllProductsAdmin = async (req, res, next) => {
  try {
    const { categoria, q, estado, destacado, orden } = req.query;
    const filtros = {};

    if (categoria) filtros.categoria = categoria;
    if (q) filtros.nombre = { $regex: q, $options: 'i' };

    if (estado === 'activo') {
      filtros.activo = true;
    } else if (estado === 'inactivo') {
      filtros.activo = false;
    }

    if (destacado === 'true') {
      filtros.destacado = true;
    }

    let consulta = Product.find(filtros);

    if (orden === 'precio_asc') {
      consulta = consulta.sort({ precio: 1 });
    } else {
      consulta = consulta.sort({ createdAt: -1 });
    }

    const productos = await consulta;

    return res.status(200).json({ productos });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const producto = await Product.findOne({
      _id: req.params.id,
      activo: true
    });

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    return res.status(200).json({ producto });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  let imagenSubida;

  try {
    const datos = prepararDatos(req.body);

    if (req.file) {
      imagenSubida = await subirImagen(req.file);
      datos.imagen = imagenSubida.secure_url;
      datos.imagenId = imagenSubida.public_id;
    }

    const producto = await Product.create(datos);

    return res.status(201).json({
      mensaje: 'Producto creado correctamente',
      producto
    });
  } catch (error) {
    if (imagenSubida?.public_id) {
      await eliminarImagen(imagenSubida.public_id).catch(() => {});
    }

    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: 'Ya existe un producto con ese nombre'
      });
    }

    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  let imagenSubida;

  try {
    const producto = await Product.findById(req.params.id);

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    const imagenAnteriorId = producto.imagenId;
    const datos = prepararDatos(req.body);

    if (req.file) {
      imagenSubida = await subirImagen(req.file);
      datos.imagen = imagenSubida.secure_url;
      datos.imagenId = imagenSubida.public_id;
    }

    Object.assign(producto, datos);
    await producto.save();

    if (imagenSubida?.public_id && imagenAnteriorId) {
      await eliminarImagen(imagenAnteriorId).catch(() => {});
    }

    return res.status(200).json({
      mensaje: 'Producto actualizado correctamente',
      producto
    });
  } catch (error) {
    if (imagenSubida?.public_id) {
      await eliminarImagen(imagenSubida.public_id).catch(() => {});
    }

    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: 'Ya existe un producto con ese nombre'
      });
    }

    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const producto = await Product.findById(req.params.id);

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    if (!producto.activo) {
      return res.status(400).json({
        mensaje: 'El producto ya está dado de baja'
      });
    }

    producto.activo = false;
    await producto.save();

    await eliminarImagen(producto.imagenId).catch(() => {});

    return res.status(200).json({
      mensaje: 'Producto eliminado correctamente'
    });
  } catch (error) {
    next(error);
  }
};

// Reactiva un producto dado de baja.
export const reactivateProduct = async (req, res, next) => {
  try {
    const producto = await Product.findById(req.params.id);

    if (!producto) {
      return res.status(404).json({
        mensaje: 'Producto no encontrado'
      });
    }

    if (producto.activo) {
      return res.status(400).json({
        mensaje: 'El producto ya está activo'
      });
    }

    producto.activo = true;
    await producto.save();

    return res.status(200).json({
      mensaje: 'Producto reactivado correctamente',
      producto
    });
  } catch (error) {
    next(error);
  }
};

export const toggleProductFeatured = async (req, res, next) => {
  try {
    const producto = await Product.findById(req.params.id);

    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    producto.destacado = req.body.destacado;
    await producto.save();

    return res.status(200).json({
      mensaje: 'Estado destacado actualizado correctamente',
      producto
    });
  } catch (error) {
    next(error);
  }
};
