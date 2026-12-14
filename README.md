# FutZone Backend

API REST para el proyecto escolar FutZone: reservas de canchas de fútbol y tienda online.

## Tecnologías

- Node.js 22+
- Express 5 (ES Modules)
- MongoDB Atlas + Mongoose
- pnpm
- JWT en cookie httpOnly
- Cloudinary, Nodemailer y Mercado Pago (integraciones preparadas)

## Instalación

```bash
pnpm install
cp .env.example .env
```

En Windows, copiá `.env.example` como `.env` desde el Explorador y completá las variables. No compartas ni subas `.env`.

## Desarrollo

```bash
pnpm dev
```

API: `http://localhost:3000`
Health check: `http://localhost:3000/api/health`

## Crear administrador inicial

Completá `ADMIN_EMAIL` y `ADMIN_PASSWORD` en `.env` y ejecutá:

```bash
pnpm seed:admin
```

## Estructura

```text
src/
  config/       # MongoDB, CORS, Cloudinary, Multer, mail y Mercado Pago
  controllers/  # Controladores HTTP
  middlewares/  # Autenticación, permisos y errores
  models/       # User, Field, Booking, Product, Cart y Order
  routes/       # Router principal
  services/     # Lógica de negocio e integraciones
  utils/        # Utilidades compartidas
scripts/        # Seeds
```

## Decisiones funcionales del proyecto

- Roles `cliente` y `admin`; el primer administrador se crea mediante seed.
- Sesión JWT en cookie httpOnly con duración prevista de 4 horas.
- Reservas de una hora; fechas `YYYY-MM-DD` y horas `HH:00`.
- Ventana de reservas: hoy a 30 días; cancelación del cliente hasta 2 horas antes.
- Las reservas se pagan en el complejo.
- Los productos se pagan mediante Mercado Pago; el stock se descuenta únicamente al aprobarse el pago.
- Imágenes en memoria con Multer: JPG, PNG o WEBP, máximo 2 MB.

## Estado

Esta es la base limpia del backend: configuración, servidor, modelos iniciales, middleware y seed de administrador. Los flujos completos de autenticación, canchas, reservas, catálogo, carrito, Mercado Pago y panel admin se implementan y prueban por etapas; no se consideran terminados solo por existir sus modelos.
