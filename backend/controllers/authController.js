const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'super_secret_key_for_hr_assistant_12345',
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
};

exports.register = async (req, res, next) => {
  try {
    const { nombre, apellido, correo, contrasena, rol, departamento, fecha_ingreso } = req.body;

    // Verificar si el correo ya existe
    const userExists = await User.findOne({ where: { correo } });
    if (userExists) {
      return res.status(400).json({
        ok: false,
        error: 'El correo electrónico ya está registrado'
      });
    }

    // Encriptar contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(contrasena, salt);

    // Crear usuario
    const newUser = await User.create({
      nombre,
      apellido,
      correo,
      contrasena: hashedPassword,
      rol: rol || 'colaborador',
      departamento,
      fecha_ingreso,
      estado: 'activo'
    });

    // Generar JWT
    const token = generateToken(newUser.id);

    // Devolver perfil sin contraseña
    const userResponse = {
      id: newUser.id,
      nombre: newUser.nombre,
      apellido: newUser.apellido,
      correo: newUser.correo,
      rol: newUser.rol,
      departamento: newUser.departamento,
      fecha_ingreso: newUser.fecha_ingreso,
      estado: newUser.estado
    };

    return res.status(201).json({
      ok: true,
      token,
      usuario: userResponse
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { correo, contrasena } = req.body;

    // Buscar el usuario
    const user = await User.findOne({ where: { correo } });
    if (!user) {
      return res.status(401).json({
        ok: false,
        error: 'Correo electrónico o contraseña incorrectos'
      });
    }

    // Verificar si está activo
    if (user.estado === 'inactivo') {
      return res.status(403).json({
        ok: false,
        error: 'Su cuenta se encuentra inactiva. Comuníquese con RRHH.'
      });
    }

    // Verificar la contraseña
    const isMatch = await bcrypt.compare(contrasena, user.contrasena);
    if (!isMatch) {
      return res.status(401).json({
        ok: false,
        error: 'Correo electrónico o contraseña incorrectos'
      });
    }

    // Generar token
    const token = generateToken(user.id);

    return res.json({
      ok: true,
      token,
      usuario: {
        id: user.id,
        nombre: user.nombre,
        apellido: user.apellido,
        correo: user.correo,
        rol: user.rol,
        departamento: user.departamento,
        fecha_ingreso: user.fecha_ingreso,
        estado: user.estado
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.profile = async (req, res, next) => {
  try {
    return res.json({
      ok: true,
      usuario: req.user
    });
  } catch (error) {
    next(error);
  }
};
