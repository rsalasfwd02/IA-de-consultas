const sequelize = require('../config/database');
const User = require('./User');
const Conversation = require('./Conversation');
const Message = require('./Message');
const EmotionalCheckin = require('./EmotionalCheckin');
const ClimateSurvey = require('./ClimateSurvey');
const RiskAlert = require('./RiskAlert');

// Associations
User.hasMany(Conversation, { foreignKey: 'usuario_id', as: 'conversaciones' });
Conversation.belongsTo(User, { foreignKey: 'usuario_id', as: 'usuario' });

Conversation.hasMany(Message, { foreignKey: 'conversacion_id', as: 'mensajes' });
Message.belongsTo(Conversation, { foreignKey: 'conversacion_id', as: 'conversacion' });

User.hasMany(EmotionalCheckin, { foreignKey: 'usuario_id', as: 'checkins' });
EmotionalCheckin.belongsTo(User, { foreignKey: 'usuario_id', as: 'usuario' });

User.hasMany(ClimateSurvey, { foreignKey: 'usuario_id', as: 'encuestasClima' });
ClimateSurvey.belongsTo(User, { foreignKey: 'usuario_id', as: 'usuario' });

User.hasMany(RiskAlert, { foreignKey: 'usuario_id', as: 'alertasRiesgo' });
RiskAlert.belongsTo(User, { foreignKey: 'usuario_id', as: 'usuario' });

module.exports = {
  sequelize,
  User,
  Conversation,
  Message,
  EmotionalCheckin,
  ClimateSurvey,
  RiskAlert
};
