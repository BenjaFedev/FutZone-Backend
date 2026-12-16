# FutZone Backend

API REST del proyecto **FutZone**, una plataforma para la gestión de alquiler de canchas de fútbol y venta de productos deportivos.

El backend administra usuarios, autenticación, productos, carrito de compras, órdenes y pagos mediante Mercado Pago. También incorpora el acceso público al listado de canchas.

## Tecnologías

- Node.js
- Express 5
- MongoDB Atlas
- Mongoose
- JWT y cookies HTTP
- bcryptjs
- express-validator
- Cloudinary
- Multer
- Nodemailer
- Mailtrap
- Mercado Pago SDK
- Helmet
- Morgan
- CORS
- pnpm

## Requisitos

- Node.js 22 o superior.
- pnpm.
- MongoDB Atlas o una instancia de MongoDB.
- Cuentas de Cloudinary, Mailtrap y Mercado Pago para utilizar los servicios correspondientes.

## Instalación

Clonar el repositorio:

```bash
git clone https://github.com/BenjaFedev/FutZone-Backend.git
cd FutZone-Backend
```

Instalar dependencias:

```bash
pnpm install
```

Crear un archivo `.env` en la raíz del proyecto tomando como referencia `.env.example`.

Completar las variables de entorno necesarias.

Iniciar el servidor en desarrollo:

```bash
pnpm dev
```

El servidor estará disponible en:

```text
http://localhost:3000
```

## Variables de entorno

| Variable | Descripción |
|---|---|
| PORT | Puerto del servidor |
| NODE_ENV | Entorno de ejecución |
| MONGO_URI | Conexión a MongoDB |
| JWT_SECRET | Secreto para firmar tokens |
| JWT_EXPIRES_IN | Duración del token |
| COOKIE_NAME | Nombre de la cookie de autenticación |
| FRONTEND_URL | URL del frontend |
| CORS_ORIGINS | Orígenes permitidos por CORS |
| COOKIE_SECURE | Habilita cookies Secure |
| COOKIE_SAME_SITE | Política SameSite de la cookie |
| DNS_SERVERS | Servidores DNS alternativos |
| ADMIN_NOMBRE | Nombre del administrador |
| ADMIN_APELLIDO | Apellido del administrador |
| ADMIN_EMAIL | Email del administrador |
| ADMIN_TELEFONO | Teléfono del administrador |
| ADMIN_PASSWORD | Contraseña del administrador |
| CLOUDINARY_CLOUD_NAME | Nombre de cuenta Cloudinary |
| CLOUDINARY_API_KEY | API Key de Cloudinary |
| CLOUDINARY_API_SECRET | API Secret de Cloudinary |
| MAIL_HOST | Servidor SMTP |
| MAIL_PORT | Puerto SMTP |
| MAIL_USER | Usuario SMTP |
| MAIL_PASS | Contraseña SMTP |
| MAIL_FROM | Remitente de los correos |
| MP_ACCESS_TOKEN | Access Token de Mercado Pago |
| MP_WEBHOOK_SECRET | Secreto para validar webhooks |
| MP_SUCCESS_URL | URL de retorno de pago aprobado |
| MP_PENDING_URL | URL de retorno de pago pendiente |
| MP_FAILURE_URL | URL de retorno de pago rechazado |

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `pnpm dev` | Inicia el servidor en desarrollo con recarga automática |
| `pnpm start` | Inicia el servidor |
| `pnpm check` | Verifica la sintaxis de los archivos JavaScript |
| `pnpm seed:admin` | Crea o actualiza el administrador desde las variables de entorno |

## Endpoints

Todas las rutas de la API utilizan el prefijo `/api`.

### Estado del servidor

| Método | Ruta | Protección | Códigos |
|---|---|---|---|
| GET | `/api/health` | Pública | 200 |

### Usuarios y autenticación

| Método | Ruta | Protección | Body | Códigos |
|---|---|---|---|---|
| POST | `/api/usuarios/registro` | Pública | nombre, apellido, email, telefono, password | 201, 400, 409 |
| POST | `/api/usuarios/verificar` | Pública | email, codigo | 200, 400 |
| POST | `/api/usuarios/reenviar-codigo` | Pública | email | 200, 400 |
| POST | `/api/usuarios/login` | Pública | email, password | 200, 400, 401, 403 |
| POST | `/api/usuarios/logout` | Pública | Sin body | 200 |
| GET | `/api/usuarios/perfil` | Autenticado | Sin body | 200, 401, 403 |

### Productos

| Método | Ruta | Protección | Body | Códigos |
|---|---|---|---|---|
| GET | `/api/productos` | Pública | Query opcional | 200 |
| GET | `/api/productos/:id` | Pública | Sin body | 200, 400, 404 |
| POST | `/api/productos` | Admin | FormData con imagen y datos del producto | 201, 400, 401, 403 |
| PUT | `/api/productos/:id` | Admin | FormData con datos actualizados | 200, 400, 401, 403, 404 |
| DELETE | `/api/productos/:id` | Admin | Sin body | 200, 401, 403, 404 |
| PATCH | `/api/productos/:id/destacado` | Admin | destacado | 200, 400, 401, 403, 404 |

Filtros disponibles:

- `categoria`
- `q`
- `destacado`
- `orden=precio_asc`

### Carrito

Todos los endpoints requieren autenticación.

| Método | Ruta | Body | Códigos |
|---|---|---|---|
| GET | `/api/carrito` | Sin body | 200, 401 |
| POST | `/api/carrito/items` | productoId, cantidad | 200, 400, 401, 404 |
| PATCH
