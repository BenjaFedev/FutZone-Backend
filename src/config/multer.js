import multer from 'multer';

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter(_req, file, callback) {
    if (!allowedTypes.includes(file.mimetype)) return callback(new Error('Formato de imagen no permitido'));
    callback(null, true);
  }
});
