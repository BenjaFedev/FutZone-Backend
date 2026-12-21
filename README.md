# ⚽ FutZone Backend

API REST del proyecto **FutZone**, una plataforma para la gestión de alquiler de canchas de fútbol y venta de productos deportivos.

El backend administra usuarios, autenticación, productos, carrito de compras, órdenes y pagos mediante Mercado Pago. También incorpora el acceso público al listado de canchas.

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22+-339933?logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Mongoose-ODM-880000" />
  <img src="https://img.shields.io/badge/JavaScript-ESM-F7DF1E?logo=javascript&logoColor=black" />
  <img src="https://img.shields.io/badge/pnpm-Package_Manager-F69220?logo=pnpm&logoColor=white" />
</p>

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

## 📌 Descripción

FutZone es una plataforma web orientada al ámbito deportivo que permite a los usuarios descubrir y alquilar canchas de fútbol, comprar productos e insumos deportivos y gestionar sus operaciones desde un mismo lugar.

Este repositorio contiene el backend de FutZone, desarrollado como una API REST que centraliza la lógica de negocio, el acceso a la base de datos, la autenticación, las reservas, las compras y las integraciones externas.

## ✨ Funcionalidades

- 🔐 Registro, autenticación y gestión de usuarios.
- 🔑 Autenticación mediante JSON Web Tokens (JWT).
- 🔒 Encriptación de contraseñas con bcryptjs.
- 👑 Gestión y validación de permisos administrativos.
- 🏟️ Administración y consulta de canchas de fútbol.
- 📅 Gestión de reservas y validaciones de fechas.
- 🛒 Gestión del carrito de compras.
- 📦 Administración de productos y pedidos.
- 💳 Integración con Mercado Pago para procesar pagos.
- 🔔 Recepción y procesamiento de notificaciones de pago mediante webhooks.
- ☁️ Almacenamiento y gestión de imágenes con Cloudinary.
- 📧 Envío de correos electrónicos mediante Nodemailer.
- 🤖 Integración de FutZoneBot con Groq.
- 🛡️ Validación de datos y manejo centralizado de errores.
- 🩺 Endpoint de health check para verificar el estado de la API.

## 🛠️ Tecnologías

| Tecnología | Uso |
|---|---|
| Node.js | Entorno de ejecución |
| Express 5 | Framework para la API REST |
| MongoDB | Base de datos NoSQL |
| Mongoose | Modelado y gestión de datos |
| JWT | Autenticación |
| bcryptjs | Hash de contraseñas |
| express-validator | Validación de datos |
| Helmet | Protección mediante encabezados HTTP |
| CORS | Control de acceso entre orígenes |
| Cookie Parser | Lectura de cookies |
| Morgan | Registro de solicitudes HTTP |
| Multer | Manejo de archivos |
| Cloudinary | Gestión de imágenes |
| Mercado Pago | Procesamiento de pagos |
| Nodemailer | Envío de correos electrónicos |
| pnpm | Gestor de paquetes |

## 📂 Estructura del proyecto

```text
FutZone-Backend/
├── scripts/
│   └── seedAdmin.js
├── src/
│   ├── config/
│   │   ├── cloudinary.js
│   │   ├── cors.js
│   │   ├── db.js
│   │   ├── mailer.js
│   │   ├── mercadoPago.js
│   │   └── multer.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── bookingController.js
│   │   ├── cartController.js
│   │   ├── chatbotController.js
│   │   ├── fieldController.js
│   │   ├── healthController.js
│   │   ├── orderController.js
│   │   ├── orderWebhookController.js
│   │   ├── productController.js
│   │   └── userController.js
│   ├── middlewares/
│   │   ├── adminMiddleware.js
│   │   ├── authMiddleware.js
│   │   ├── errorHandler.js
│   │   ├── handleMulterError.js
│   │   ├── notFound.js
│   │   ├── productValidation.js
│   │   ├── validateAdmin.js
│   │   ├── validateBooking.js
│   │   ├── validateField.js
│   │   └── validateRequest.js
│   ├── models/
│   │   ├── Booking.js
│   │   ├── Cart.js
│   │   ├── Field.js
│   │   ├── Order.js
│   │   ├── Product.js
│   │   └── User.js
│   ├── routes/
│   │   ├── admin.routes.js
│   │   ├── api.routes.js
│   │   ├── booking.routes.js
│   │   ├── chatbot.routes.js
│   │   ├── field.routes.js
│   │   └── server.js
│   ├── utils/
│   │   ├── cloudinaryImage.js
│   │   ├── fechas.js
│   │   └── httpError.js
│   └── server.js
├── index.js
├── package.json
├── pnpm-lock.yaml
└── .env
```

## ⚙️ Instalación

### Requisitos previos

- Node.js 22 o superior.
- pnpm 10.12.1.
- Una instancia de MongoDB.
- Credenciales de los servicios externos utilizados.

### 1. Clonar el repositorio

```bash
git clone https://github.com/BenjaFedev/FutZone-Backend.git
cd FutZone-Backend
```

### 2. Instalar dependencias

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
| PATCH | `/api/carrito/items/:productoId` | cantidad | 200, 400, 401, 404 |
| DELETE | `/api/carrito/items/:productoId` | Sin body | 200, 401, 404 |
| DELETE | `/api/carrito` | Sin body | 200, 401 |

### Órdenes y Mercado Pago

| Método | Ruta | Protección | Body | Códigos |
|---|---|---|---|---|
| POST | `/api/ordenes` | Autenticado | Sin body; utiliza el carrito del usuario | 201, 400, 401, 409 |
| GET | `/api/ordenes/mias` | Autenticado | Sin body | 200, 401 |
| GET | `/api/ordenes` | Admin | Query: estado, desde, hasta | 200, 400, 401, 403 |
| POST | `/api/ordenes/webhook` | Pública, con validación de firma | Notificación de Mercado Pago | 200 |

El flujo de pagos utiliza órdenes locales almacenadas en MongoDB y órdenes de Mercado Pago. La confirmación del pago se procesa mediante un webhook.

### Canchas

Actualmente se encuentra implementado el listado público de canchas.

| Método | Ruta | Protección | Códigos |
|---|---|---|---|
| GET | `/api/canchas` | Pública | 200 |

## Modelos de datos

| Modelo | Descripción |
|---|---|
| User | Usuarios, datos personales, contraseña cifrada, rol, verificación y estado de cuenta |
| Product | Productos, descripción, precio, stock, categoría e imágenes |
| Cart | Carrito asociado a un usuario con sus productos y cantidades |
| Order | Órdenes de compra, productos, importes y estado del pago |
| Field | Canchas, tipo, superficie, horarios, precio e imagen |
| Booking | Reservas asociadas a usuarios y canchas, fecha, hora, precio y estado |

## Autenticación y permisos

La autenticación utiliza JWT almacenado en una cookie HTTP.

Los roles disponibles son:

- `cliente`
- `admin`

Los middlewares principales son:

- `autenticador`: valida la sesión y el estado del usuario.
- `esAdmin`: restringe el acceso a funcionalidades administrativas.

Las contraseñas se almacenan mediante hashing con bcryptjs.

## Servicios externos

- **MongoDB Atlas:** almacenamiento de datos.
- **Cloudinary:** almacenamiento de imágenes.
- **Mailtrap:** pruebas de envío de correos electrónicos.
- **Mercado Pago:** procesamiento de pagos y notificaciones mediante webhook.

## Despliegue

El backend se encuentra desplegado en Render.

URL:

https://futzone-backend-9cl9.onrender.com

## Estructura del proyecto

```text
FutZone-Backend/
├── scripts/
│   └── seedAdmin.js
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
├── .env.example
├── .gitignore
├── index.js
├── package.json
└── pnpm-lock.yaml
```

## Equipo

Proyecto desarrollado como trabajo final de formación Full Stack.

**FutZone** — Alquiler de canchas y tienda de artículos deportivos.
