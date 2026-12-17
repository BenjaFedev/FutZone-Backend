import cloudinary from '../config/cloudinary.js';

export const subirImagenCloudinary = (buffer, carpeta) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: carpeta },
      (error, resultado) => {
        if (error) return reject(error);
        resolve(resultado);
      }
    );

    stream.end(buffer);
  });
};

export const borrarImagenCloudinary = async (publicId) => {
  if (!publicId) return;

  await cloudinary.uploader.destroy(publicId);
};