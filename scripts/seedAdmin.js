
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import User from '../src/models/User.js';

try {
  await connectDB();

  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;
  const telefono = process.env.ADMIN_TELEFONO;

  if (!email || !password || !telefono) {
    throw new Error('Configurá ADMIN_EMAIL, ADMIN_PASSWORD y ADMIN_TELEFONO en .env');
  }

  if (password === 'CAMBIAR_ESTA_CLAVE') {
    throw new Error('Debés cambiar ADMIN_PASSWORD en .env');
  }

  const administradorExistente = await User.findOne({ email });

  if (administradorExistente) {
    console.log('El administrador ya existe');
  } else {
    await User.create({
      nombre: process.env.ADMIN_NOMBRE || 'Administrador',
      apellido: process.env.ADMIN_APELLIDO || 'FutZone',
      email,
      telefono,
      password,
      rol: 'admin',
      activo: true,
      isVerified: true
    });

    console.log('Administrador creado correctamente');
  }
} catch (error) {
  console.error(`No se pudo crear el administrador: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
