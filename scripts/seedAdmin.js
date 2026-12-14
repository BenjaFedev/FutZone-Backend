import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../src/config/db.js';
import User from '../src/models/User.js';

try {
  await connectDB();
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password === 'CAMBIAR_ESTA_CLAVE') throw new Error('Configurá ADMIN_EMAIL y ADMIN_PASSWORD en .env');
  const existing = await User.findOne({ email });
  if (existing) {
    console.log('El administrador ya existe');
  } else {
    const hash = await bcrypt.hash(password, 12);
    await User.create({
      nombre: process.env.ADMIN_NOMBRE || 'Administrador',
      apellido: process.env.ADMIN_APELLIDO || 'FutZone',
      email,
      telefono: process.env.ADMIN_TELEFONO || '0000000000',
      password: hash,
      rol: 'admin',
      activo: true,
      verificado: true
    });
    console.log('Administrador creado correctamente');
  }
} catch (error) {
  console.error(`No se pudo crear el administrador: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
