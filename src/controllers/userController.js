
import { randomInt } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { createTransporter } from '../config/mailer.js';

export const registerUser = async (req, res, next) => {
  try {
    const { nombre, apellido, email, telefono, password } = req.body;

    const emailNormalizado = email.toLowerCase().trim();

    const usuarioExistente = await User.findOne({
      email: emailNormalizado
    });

    if (usuarioExistente) {
      return res.status(409).json({
        mensaje: 'Ese email ya está registrado'
      });
    }

    const transporter = createTransporter();

    if (!transporter) {
      return res.status(500).json({
        mensaje: 'El servicio de correo no está configurado'
      });
    }

    const codigo = randomInt(100000, 1000000).toString();
    const vencimiento = new Date(Date.now() + 15 * 60 * 1000);

    const usuario = await User.create({
      nombre,
      apellido,
      email: emailNormalizado,
      telefono,
      password,
      rol: 'cliente',
      activo: true,
      isVerified: false,
      verificationCode: codigo,
      verificationExpires: vencimiento
    });

    try {
      await transporter.sendMail({
        from: process.env.MAIL_FROM,
        to: emailNormalizado,
        subject: 'Verificá tu cuenta de FutZone',
        text: `Tu código de verificación es ${codigo}. Vence en 15 minutos.`,
        html: `
          <h2>Bienvenido a FutZone</h2>
          <p>Para verificar tu cuenta, ingresá el siguiente código:</p>
          <h1>${codigo}</h1>
          <p>Este código vence en 15 minutos.</p>
        `
      });
    } catch (error) {
      await User.findByIdAndDelete(usuario._id);
      throw error;
    }

    return res.status(201).json({
      mensaje: 'Usuario registrado. Revisá tu correo para verificar tu cuenta.',
      email: emailNormalizado
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: 'Ese email ya está registrado'
      });
    }

    next(error);
  }
};

export const verifyUser = async (req, res, next) => {
  try {
    const { email, codigo } = req.body;

    const usuario = await User.findOne({
      email: email.toLowerCase().trim()
    }).select('+verificationCode +verificationExpires');

    if (
      !usuario ||
      usuario.isVerified ||
      usuario.verificationCode !== codigo ||
      !usuario.verificationExpires ||
      usuario.verificationExpires <= new Date()
    ) {
      return res.status(400).json({
        mensaje: 'Código incorrecto o vencido'
      });
    }

    usuario.isVerified = true;
    usuario.verificationCode = undefined;
    usuario.verificationExpires = undefined;

    await usuario.save();

    return res.status(200).json({
      mensaje: 'Cuenta verificada correctamente'
    });
  } catch (error) {
    next(error);
  }
};

export const resendVerificationCode = async (req, res, next) => {
  try {
    const emailNormalizado = req.body.email.toLowerCase().trim();

    const usuario = await User.findOne({
      email: emailNormalizado
    });

    if (!usuario) {
      return res.status(404).json({
        mensaje: 'No existe una cuenta con ese email'
      });
    }

    if (usuario.isVerified) {
      return res.status(400).json({
        mensaje: 'La cuenta ya está verificada'
      });
    }

    const transporter = createTransporter();

    if (!transporter) {
      return res.status(500).json({
        mensaje: 'El servicio de correo no está configurado'
      });
    }

    const codigo = randomInt(100000, 1000000).toString();

    usuario.verificationCode = codigo;
    usuario.verificationExpires = new Date(Date.now() + 15 * 60 * 1000);

    await usuario.save();

    await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: emailNormalizado,
      subject: 'Tu nuevo código de verificación de FutZone',
      text: `Tu nuevo código de verificación es ${codigo}. Vence en 15 minutos.`,
      html: `
        <h2>Verificación de cuenta FutZone</h2>
        <p>Tu nuevo código de verificación es:</p>
        <h1>${codigo}</h1>
        <p>Este código vence en 15 minutos.</p>
      `
    });

    return res.status(200).json({
      mensaje: 'Se envió un nuevo código de verificación'
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const emailNormalizado = req.body.email.toLowerCase().trim();
    const { password } = req.body;

    const usuario = await User.findOne({
      email: emailNormalizado
    }).select('+password');

    if (!usuario || !(await bcrypt.compare(password, usuario.password))) {
      return res.status(401).json({
        mensaje: 'Email o contraseña incorrectos'
      });
    }

    if (!usuario.isVerified) {
      return res.status(403).json({
        codigo: 'NO_VERIFICADO',
        mensaje: 'Debés verificar tu cuenta antes de iniciar sesión'
      });
    }

    if (!usuario.activo) {
      return res.status(403).json({
        codigo: 'SUSPENDIDO',
        mensaje: 'Tu cuenta se encuentra suspendida'
      });
    }

    const token = jwt.sign(
      {
        id: usuario._id.toString(),
        rol: usuario.rol
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '4h'
      }
    );

    const enProduccion = process.env.NODE_ENV === 'production';

    res.cookie(process.env.COOKIE_NAME || 'futzone_token', token, {
      httpOnly: true,
      secure: enProduccion,
      sameSite: enProduccion ? 'none' : 'lax',
      maxAge: 4 * 60 * 60 * 1000
    });

    return res.status(200).json({
      mensaje: 'Inicio de sesión correcto',
      usuario: usuario.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

export const logoutUser = (req, res) => {
  const enProduccion = process.env.NODE_ENV === 'production';

  res.clearCookie(process.env.COOKIE_NAME || 'futzone_token', {
    httpOnly: true,
    secure: enProduccion,
    sameSite: enProduccion ? 'none' : 'lax'
  });

  return res.status(200).json({
    mensaje: 'Sesión cerrada correctamente'
  });
};

export const getProfile = (req, res) => {
  return res.status(200).json({
    usuario: req.user.toJSON()
  });
};
