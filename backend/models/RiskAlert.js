const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const RiskAlert = sequelize.define('RiskAlert', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  tipo_alerta: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  nivel_riesgo: {
    type: DataTypes.ENUM('bajo', 'medio', 'alto', 'critico'),
    allowNull: false
  },
  atendido: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false
  },
  fecha: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  tableName: 'alertas_riesgo'
});

module.exports = RiskAlert;
