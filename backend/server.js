const app = require('./app');
const { sequelize } = require('./models');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // 1. Probar autenticación con la base de datos
    await sequelize.authenticate();
    console.log('[Database] Conexión establecida correctamente con el servidor MySQL.');

    // 2. Sincronizar modelos (creará las tablas si no existen)
    await sequelize.sync({ alter: true });
    console.log('[Database] Base de datos sincronizada con éxito (alter: true).');

    // 3. Iniciar escucha del servidor
    app.listen(PORT, () => {
      console.log(`\n================================================================`);
      console.log(`[Server] Servidor de Asistente de RRHH escuchando en el puerto ${PORT}`);
      console.log(`[Server] Entorno: ${process.env.NODE_ENV || 'development'}`);
      console.log(`[Server] URL base de la API: http://localhost:${PORT}/api`);
      console.log(`================================================================\n`);
    });
  } catch (error) {
    console.error('\n================================================================');
    console.error('[Server] ERROR CRÍTICO al iniciar el backend:');
    console.error(error.message);
    console.error('----------------------------------------------------------------');
    console.error('Por favor verifica lo siguiente:');
    console.error('1. ¿Está MySQL activo en tu equipo local?');
    console.error('2. ¿Existe la base de datos "hr_assistant_db"?');
    console.error('   (Puedes crearla ejecutando: CREATE DATABASE hr_assistant_db;)');
    console.error('3. ¿Las credenciales en el archivo .env (usuario/contraseña) son correctas?');
    console.error('================================================================\n');
    process.exit(1);
  }
};

startServer();
