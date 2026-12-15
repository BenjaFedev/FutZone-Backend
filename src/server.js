import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import { corsOptions } from './config/cors.js';
import apiRoutes from './routes/api.routes.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';

export class Server {
  constructor() {
    this.app = express();
    this.port = Number(process.env.PORT || 3000);
    this.middlewares();
    this.routes();
    this.app.use(notFound);
    this.app.use(errorHandler);
  }

  middlewares() {
    this.app.use(helmet());
    this.app.use(cors(corsOptions));
    this.app.use(morgan('dev'));
    this.app.use(express.json({ limit: '1mb' }));
    this.app.use(cookieParser());
  }

  routes() {
    this.app.get('/', (_req, res) => res.json({ mensaje: 'Bienvenido a FutZone API', estado: 'funcionando' }));
    this.app.use('/api', apiRoutes);
  }

  async listen() {
    try {
      await connectDB();
      this.app.listen(this.port, () => console.log(`FutZone API escuchando en http://localhost:${this.port}`));
    } catch (error) {
      console.error(`No se pudo iniciar FutZone: ${error.message}`);
      process.exitCode = 1;
    }
  }
}
