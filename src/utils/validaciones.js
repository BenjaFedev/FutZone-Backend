export const REGEX_PASSWORD = /^(?=.*[a-záéíóúñ])(?=.*[A-ZÁÉÍÓÚÑ])(?=.*\d).{8,40}$/;

export const MENSAJE_PASSWORD = 'La contraseña debe tener entre 8 y 40 caracteres, una mayúscula, una minúscula y un número.';

export const TALLES = {
  indumentaria: ['S', 'M', 'L', 'XL', 'XXL'],
  botines: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45']
};

export const CATEGORIAS = ['indumentaria', 'botines', 'pelotas', 'bebidas', 'accesorios'];

export const usaTalles = (categoria) => Boolean(TALLES[categoria]);

export const stockDelTalle = (producto, talle) => {
  if (!usaTalles(producto.categoria)) return producto.stock;
  return Number(producto.stockTalles?.get?.(talle) ?? producto.stockTalles?.[talle] ?? 0);
};
