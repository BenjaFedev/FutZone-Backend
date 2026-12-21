# ⚽ FutZone Backend

<p align="center">
  <strong>API REST para FutZone</strong><br>
  Plataforma de alquiler de canchas de fútbol y comercialización de productos deportivos.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22+-339933?logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Mongoose-ODM-880000" />
  <img src="https://img.shields.io/badge/JavaScript-ESM-F7DF1E?logo=javascript&logoColor=black" />
  <img src="https://img.shields.io/badge/pnpm-Package_Manager-F69220?logo=pnpm&logoColor=white" />
</p>

---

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

```bash
pnpm install
```

### 3. Configurar variables de entorno

Crear un archivo `.env` en la raíz del proyecto.

```env
PORT=3000
MONGODB_URI=

JWT_SECRET=

FRONTEND_URL=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

MP_ACCESS_TOKEN=
MP_WEBHOOK_SECRET=

EMAIL_USER=
EMAIL_PASS=

GROQ_API_KEY=
```

Completar las variables con las credenciales correspondientes a cada servicio.

**Importante:** Los nombres de las variables deben coincidir con los utilizados en los archivos de configuración del proyecto. No subir el archivo `.env` a GitHub ni compartir credenciales privadas.

### 4. Ejecutar en desarrollo

```bash
pnpm dev
```

El servidor se ejecuta con Node.js en modo watch, permitiendo reinicios automáticos ante cambios en el código.

### 5. Ejecutar en producción

```bash
pnpm start
```

## 📜 Scripts disponibles

| Comando | Descripción |
|---|---|
| `pnpm dev` | Inicia el servidor en modo desarrollo |
| `pnpm start` | Inicia el servidor |
| `pnpm check` | Verifica la sintaxis de los archivos JavaScript |
| `pnpm seed:admin` | Ejecuta el script de inicialización del administrador |

## 🔌 API

Las rutas de la API se centralizan en `src/routes/api.routes.js` y se montan bajo el prefijo `/api`.

| Módulo | Descripción |
|---|---|
| Usuarios | Registro, autenticación y gestión de cuentas |
| Administración | Operaciones y permisos administrativos |
| Productos | Consulta y gestión del catálogo |
| Canchas | Consulta y gestión de espacios deportivos |
| Reservas | Gestión de reservas de canchas |
| Carrito | Administración del carrito de compras |
| Pedidos | Gestión de órdenes y compras |
| Webhooks | Procesamiento de notificaciones de Mercado Pago |
| Chatbot | Asistente virtual FutZoneBot |
| Health | Verificación del estado de la API |

### Health Check

Permite verificar que la API se encuentra funcionando y consultar el estado de la conexión a la base de datos.

```http
GET /api/health
```

## 💳 Integraciones externas

### Mercado Pago

La API integra Mercado Pago para gestionar el flujo de pagos de las compras realizadas en FutZone.

El backend administra la creación de operaciones de pago y el procesamiento de notificaciones recibidas mediante webhooks.

### Cloudinary

Se utiliza para la gestión y almacenamiento de imágenes asociadas a los productos y otros recursos de la plataforma.

### Nodemailer

Permite gestionar el envío de correos electrónicos desde el backend.

### FutZoneBot

El asistente virtual utiliza Groq para generar respuestas a las consultas de los usuarios. La comunicación se realiza desde el backend para mantener protegida la API Key.

## 🛡️ Seguridad

El backend incorpora diferentes mecanismos para proteger y validar las operaciones de la API:

- Autenticación mediante JWT.
- Hash de contraseñas con bcryptjs.
- Middlewares de autenticación y autorización.
- Validación de datos de entrada.
- Protección mediante Helmet.
- Configuración de CORS.
- Manejo centralizado de errores.
- Validación de operaciones relacionadas con pagos.

## 👥 Equipo

Proyecto desarrollado como parte de una experiencia de formación y desarrollo Full Stack, con trabajo colaborativo y organización mediante Git y GitHub.

## 📄 Licencia

Proyecto privado de desarrollo académico. No se encuentra publicado bajo una licencia de distribución abierta.
