
import { randomInt, randomBytes, createHash } from 'node:crypto';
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

export const solicitarRecuperacionPassword = async (req, res, next) => {
  try {
    const email = req.body.email?.toLowerCase().trim();

    if (!email) {
      return res.status(400).json({
        mensaje: 'Ingresá un email válido.'
      });
    }

    const respuestaGenerica = {
      mensaje:
        'Si existe una cuenta asociada a ese correo, recibirás instrucciones para recuperar tu contraseña.'
    };

    const usuario = await User.findOne({
      email,
      isVerified: true,
      activo: true
    });

    if (!usuario) {
      return res.status(200).json(respuestaGenerica);
    }

    const transporter = createTransporter();

    if (!transporter) {
      return res.status(500).json({
        mensaje: 'El servicio de correo no está configurado.'
      });
    }

    const token = randomBytes(32).toString('hex');

    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    usuario.passwordResetToken = tokenHash;
    usuario.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);

    await usuario.save();

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    const enlace =
      `${frontendUrl}/recuperar-password?token=${token}&email=${encodeURIComponent(email)}`;

    await transporter.sendMail({
      from: process.env.MAIL_FROM,
      to: email,
      subject: 'Recuperá tu contraseña de FutZone',
      text: `Para recuperar tu contraseña ingresá al siguiente enlace: ${enlace}. Este enlace vence en 15 minutos.`,
      html: `
        <h2>Recuperación de contraseña - FutZone</h2>
        <p>Recibimos una solicitud para recuperar tu contraseña.</p>
        <p>Ingresá al siguiente enlace para crear una nueva:</p>
        <a href="${enlace}">Restablecer contraseña</a>
        <p>Este enlace vence en 15 minutos.</p>
        <p>Si no solicitaste este cambio, ignorá este correo.</p>
      `
    });

    return res.status(200).json(respuestaGenerica);
  } catch (error) {
    next(error);
  }
};

export const restablecerPassword = async (req, res, next) => {
  try {
    const { token, email, password } = req.body;

    if (!token || !email || !password) {
      return res.status(400).json({
        mensaje: 'Todos los campos son obligatorios.'
      });
    }

    if (password.length < 8 || password.length > 40) {
      return res.status(400).json({
        mensaje: 'La contraseña debe tener entre 8 y 40 caracteres.'
      });
    }

    const tokenHash = createHash('sha256')
      .update(token)
      .digest('hex');

    const usuario = await User.findOne({
      email: email.toLowerCase().trim(),
      passwordResetToken: tokenHash,
      passwordResetExpires: {
        $gt: new Date()
      },
      isVerified: true,
      activo: true
    }).select('+passwordResetToken +passwordResetExpires');

    if (!usuario) {
      return res.status(400).json({
        mensaje: 'El enlace es inválido o venció. Solicitá uno nuevo.'
      });
    }

    usuario.password = password;
    usuario.passwordResetToken = undefined;
    usuario.passwordResetExpires = undefined;

    await usuario.save();

    return res.status(200).json({
      mensaje: 'Contraseña restablecida correctamente. Ya podés iniciar sesión.'
    });
  } catch (error) {
    next(error);
  }
};

export const actualizarMiCuenta = async (req, res, next) => {
  try {
    const {
      nombre,
      apellido,
      email,
      passwordActual,
      passwordNueva
    } = req.body;

    if (!nombre || !apellido || !email) {
      return res.status(400).json({
        mensaje: 'Nombre, apellido y email son obligatorios.'
      });
    }

    const usuario = await User.findById(req.user._id).select('+password');

    if (!usuario || !usuario.activo) {
      return res.status(404).json({
        mensaje: 'No se encontró el usuario.'
      });
    }

    const emailNormalizado = email.toLowerCase().trim();

    if (emailNormalizado !== usuario.email) {
      return res.status(400).json({
        mensaje:
          'El cambio de email todavía no está disponible. Estamos trabajando en su verificación.'
      });
    }

    usuario.nombre = nombre.trim();
    usuario.apellido = apellido.trim();

    if (passwordNueva) {
      if (!passwordActual) {
        return res.status(400).json({
          mensaje: 'Ingresá tu contraseña actual.'
        });
      }

      const passwordValida = await bcrypt.compare(
        passwordActual,
        usuario.password
      );

      if (!passwordValida) {
        return res.status(400).json({
          mensaje: 'La contraseña actual es incorrecta.'
        });
      }

      if (passwordNueva.length < 8 || passwordNueva.length > 40) {
        return res.status(400).json({
          mensaje: 'La nueva contraseña debe tener entre 8 y 40 caracteres.'
        });
      }

      usuario.password = passwordNueva;
    }

    await usuario.save();

    return res.status(200).json({
      mensaje: 'Los datos de tu cuenta se actualizaron correctamente.',
      usuario: usuario.toJSON()
    });
  } catch (error) {
    next(error);
  }
};
