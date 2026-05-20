const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  conversacion_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  emisor: {
    type: DataTypes.ENUM('usuario', 'ia'),
    allowNull: false
  },
  mensaje: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  emocion_detectada: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  fecha: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  tableName: 'mensajes'
});

module.exports = Message;
