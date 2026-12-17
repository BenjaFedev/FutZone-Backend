import multer from 'multer';

export const manejarErroresMulter = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ mensaje: 'La imagen no puede superar los 2 MB.' });
    }

    return res.status(400).json({ mensaje: 'Error al subir la imagen.' });
  }

  if (error.message === 'Formato de imagen no permitido') {
    return res.status(400).json({ mensaje: 'Formato de imagen no permitido. Usá JPG, PNG o WEBP.' });
  }

  next(error);
};