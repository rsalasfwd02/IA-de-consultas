const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const { sequelize, User, EmotionalCheckin, ClimateSurvey, RiskAlert } = require('./models');
require('dotenv').config();

const seedDatabase = async () => {
  try {
    // 0. Crear la base de datos si no existe
    console.log('[Seeder] Asegurando la existencia de la base de datos...');
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'IA_Consultas'}\`;`);
    await connection.end();
    console.log('[Seeder] Base de datos verificada/creada.');

    await sequelize.authenticate();
    console.log('[Seeder] Conexión establecida con éxito con el servidor MySQL.');


    // Recrear tablas
    await sequelize.sync({ force: true });
    console.log('[Seeder] Tablas recreadas correctamente.');

    // 1. Generar contraseñas encriptadas
    const salt = await bcrypt.genSalt(10);
    const hashedAdmin = await bcrypt.hash('admin123', salt);
    const hashedRrhh = await bcrypt.hash('rrhh123', salt);
    const hashedEmp = await bcrypt.hash('user123', salt);

    // 2. Crear usuarios representativos
    const admin = await User.create({
      nombre: 'Sofía',
      apellido: 'Mendoza',
      correo: 'admin@company.com',
      contrasena: hashedAdmin,
      rol: 'administrador',
      departamento: 'Sistemas',
      fecha_ingreso: '2023-01-15',
      estado: 'activo'
    });

    const rrhh = await User.create({
      nombre: 'Carlos',
      apellido: 'Gómez',
      correo: 'rrhh@company.com',
      contrasena: hashedRrhh,
      rol: 'rrhh',
      departamento: 'Recursos Humanos',
      fecha_ingreso: '2024-05-10',
      estado: 'activo'
    });

    const emp1 = await User.create({
      nombre: 'Juan',
      apellido: 'Pérez',
      correo: 'empleado@company.com',
      contrasena: hashedEmp,
      rol: 'colaborador',
      departamento: 'Desarrollo',
      fecha_ingreso: '2025-02-01',
      estado: 'activo'
    });

    const emp2 = await User.create({
      nombre: 'María',
      apellido: 'Rodríguez',
      correo: 'maria@company.com',
      contrasena: hashedEmp,
      rol: 'colaborador',
      departamento: 'Marketing',
      fecha_ingreso: '2025-06-15',
      estado: 'activo'
    });

    const emp3 = await User.create({
      nombre: 'Laura',
      apellido: 'Sánchez',
      correo: 'laura@company.com',
      contrasena: hashedEmp,
      rol: 'colaborador',
      departamento: 'Ventas',
      fecha_ingreso: '2025-10-20',
      estado: 'activo'
    });

    console.log('[Seeder] Usuarios creados con éxito:');
    console.log(' - Administrador: admin@company.com (admin123)');
    console.log(' - RRHH: rrhh@company.com (rrhh123)');
    console.log(' - Colaboradores: empleado@company.com / maria@company.com / laura@company.com (user123)');

    // 3. Crear checkins socioemocionales históricos
    const now = new Date();
    const daysAgo = (num) => new Date(now.getTime() - num * 24 * 60 * 60 * 1000);

    await EmotionalCheckin.bulkCreate([
      // Juan (Desarrollo) - Muestra carga alta y cansancio
      { usuario_id: emp1.id, emocion_principal: 'estrés', nivel_estres: 8, comentario: 'Mucho agobio intentando solventar los bugs del despliegue.', fecha: daysAgo(0) },
      { usuario_id: emp1.id, emocion_principal: 'cansancio', nivel_estres: 7, comentario: 'Jornada larga. Me cuesta desconectar y descansar.', fecha: daysAgo(1) },
      { usuario_id: emp1.id, emocion_principal: 'ansiedad', nivel_estres: 9, comentario: 'Preocupado por la revisión técnica del sprint.', fecha: daysAgo(2) },
      { usuario_id: emp1.id, emocion_principal: 'calma', nivel_estres: 4, comentario: 'Inicio de semana bien balanceado.', fecha: daysAgo(4) },

      // María (Marketing) - Clima muy motivado
      { usuario_id: emp2.id, emocion_principal: 'alegría', nivel_estres: 2, comentario: '¡Lanzamos la campaña mensual con excelentes resultados!', fecha: daysAgo(0) },
      { usuario_id: emp2.id, emocion_principal: 'entusiasmo', nivel_estres: 3, comentario: 'Planificando dinámicas creativas con el equipo.', fecha: daysAgo(1) },
      { usuario_id: emp2.id, emocion_principal: 'gratitud', nivel_estres: 1, comentario: 'Me encanta la flexibilidad que tenemos en Marketing.', fecha: daysAgo(3) },
      { usuario_id: emp2.id, emocion_principal: 'confianza', nivel_estres: 2, comentario: 'Sintonía total con los objetivos de la gerencia.', fecha: daysAgo(5) },

      // Laura (Ventas) - Frustrada e incertidumbre
      { usuario_id: emp3.id, emocion_principal: 'frustración', nivel_estres: 8, comentario: 'Varios clientes cancelaron a último minuto. Presión por comisiones.', fecha: daysAgo(0) },
      { usuario_id: emp3.id, emocion_principal: 'incertidumbre', nivel_estres: 6, comentario: 'Dudas sobre si cumpliremos la cuota trimestral.', fecha: daysAgo(1) },
      { usuario_id: emp3.id, emocion_principal: 'orgullo', nivel_estres: 4, comentario: 'Buen cierre de cuenta estratégica.', fecha: daysAgo(4) }
    ]);
    console.log('[Seeder] Check-ins socioemocionales creados.');

    // 4. Registrar encuestas de clima organizacional
    await ClimateSurvey.bulkCreate([
      { usuario_id: emp1.id, satisfaccion: 3, carga_laboral: 5, liderazgo: 4, comunicacion: 3, comentario: 'La carga es muy pesada esta temporada.', fecha: daysAgo(1) },
      { usuario_id: emp2.id, satisfaccion: 5, carga_laboral: 2, liderazgo: 5, comunicacion: 5, comentario: 'Muy a gusto con el estilo de dirección actual.', fecha: daysAgo(2) },
      { usuario_id: emp3.id, satisfaccion: 3, carga_laboral: 4, liderazgo: 3, comunicacion: 3, comentario: 'Falta un poco de apoyo en el cumplimiento de objetivos.', fecha: daysAgo(1) }
    ]);
    console.log('[Seeder] Encuestas pulse de clima creadas.');

    // 5. Crear alertas de riesgo previas para la demo
    await RiskAlert.bulkCreate([
      {
        usuario_id: emp1.id,
        tipo_alerta: 'estres_alto',
        descripcion: 'Juan reportó estrés extremo (9/10) debido a la revisión técnica del sprint. Expresa: "Preocupado por la revisión técnica del sprint."',
        nivel_riesgo: 'alto',
        atendido: false,
        fecha: daysAgo(2)
      },
      {
        usuario_id: emp3.id,
        tipo_alerta: 'riesgo_emocional',
        descripcion: 'Laura reportó frustración y nivel de estrés 8/10 en Ventas. Comenta: "Varios clientes cancelaron a último minuto. Presión por comisiones."',
        nivel_riesgo: 'medio',
        atendido: false,
        fecha: daysAgo(0)
      }
    ]);
    console.log('[Seeder] Alertas de riesgo simuladas creadas.');

    console.log('\n[Seeder] Base de datos poblada exitosamente.');
    process.exit(0);
  } catch (error) {
    console.error('\n[Seeder] Error crítico durante la carga de datos:', error);
    process.exit(1);
  }
};

seedDatabase();
