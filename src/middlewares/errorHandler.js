export const errorHandler = (error, _req, res, _next) => {
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ mensaje: status === 500 ? 'Error interno del servidor' : error.message });
};
