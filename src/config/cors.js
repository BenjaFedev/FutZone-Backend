export const corsOptions = {
  origin(origin, callback) {
    const allowed = (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || '')
      .split(',').map((value) => value.trim()).filter(Boolean);
    if (!origin || allowed.includes(origin)) return callback(null, true);
    return callback(new Error('Origen no permitido por CORS'));
  },
  credentials: true
};
