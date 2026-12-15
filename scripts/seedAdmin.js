
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import User from '../src/models/User.js';

try {
  await connectDB();

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const nombre = process.env.ADMIN_NOMBRE;
  const apellido = process.env.ADMIN_APELLIDO;
  const telefono = process.env.ADMIN_TELEFONO;

  if (!email || !password || !nombre || !apellido || !telefono) {
    throw new Error('Faltan variables ADMIN en .env');
  }

  let administrador = await User.findOne({ email }).select('+password');

  if (administrador) {
    administrador.nombre = nombre;
    administrador.apellido = apellido;
    administrador.telefono = telefono;
    administrador.rol = 'admin';
    administrador.activo = true;
    administrador.isVerified = true;
    administrador.verificationCode = undefined;
    administrador.verificationExpires = undefined;

    await administrador.save();

    console.log('Administrador actualizado correctamente');
  } else {
    administrador = await User.create({
      nombre,
      apellido,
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
