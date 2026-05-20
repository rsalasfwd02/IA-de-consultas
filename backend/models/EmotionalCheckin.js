const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EmotionalCheckin = sequelize.define('EmotionalCheckin', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  emocion_principal: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  nivel_estres: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 10
    }
  },
  comentario: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  fecha: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  tableName: 'checkins_emocionales'
});

module.exports = EmotionalCheckin;
