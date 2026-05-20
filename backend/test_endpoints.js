const app = require('./app');
const http = require('http');
require('dotenv').config();

const port = 5001;
let server;

const runTests = async () => {
  // Iniciar servidor local de pruebas
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(port, resolve));
  console.log(`[Test] Servidor de prueba iniciado en el puerto ${port}`);

  const baseUrl = `http://localhost:${port}/api`;
  let token = '';

  try {
    // 1. Probar login de Colaborador
    console.log('\n[Test 1] Iniciando sesión como colaborador...');
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        correo: 'empleado@company.com',
        contrasena: 'user123'
      })
    });
    const loginData = await loginRes.json();
    if (!loginData.ok) throw new Error(`El login falló: ${loginData.error}`);
    console.log('✔ Login de colaborador correcto.');
    token = loginData.token;

    // 2. Probar obtención de perfil
    console.log('\n[Test 2] Consultando perfil de colaborador...');
    const profileRes = await fetch(`${baseUrl}/auth/profile`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const profileData = await profileRes.json();
    if (!profileData.ok) throw new Error(`No se pudo obtener el perfil: ${profileData.error}`);
    console.log(`✔ Perfil recuperado: ${profileData.usuario.nombre} ${profileData.usuario.apellido} de ${profileData.usuario.departamento} (${profileData.usuario.rol})`);

    // 3. Probar check-in emocional
    console.log('\n[Test 3] Registrando check-in emocional diario...');
    const checkinRes = await fetch(`${baseUrl}/emociones/checkin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        emocion_principal: 'ansiedad',
        nivel_estres: 7,
        comentario: 'Tengo algunas preocupaciones sobre la entrega del sprint.'
      })
    });
    const checkinData = await checkinRes.json();
    if (!checkinData.ok) throw new Error(`No se pudo registrar check-in: ${checkinData.error}`);
    console.log(`✔ Check-in registrado correctamente. ¿Alerta de riesgo gatillada?: ${checkinData.alertaGenerada}`);

    // 4. Probar encuesta de clima
    console.log('\n[Test 4] Registrando encuesta pulse de clima...');
    const surveyRes = await fetch(`${baseUrl}/clima/encuesta`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        satisfaccion: 4,
        carga_laboral: 3,
        liderazgo: 4,
        comunicacion: 5,
        comentario: 'La comunicación y transparencia del equipo de desarrollo son geniales.'
      })
    });
    const surveyData = await surveyRes.json();
    if (!surveyData.ok) throw new Error(`No se pudo registrar encuesta clima: ${surveyData.error}`);
    console.log('✔ Encuesta de clima registrada correctamente.');

    // 5. Probar interacción del chatbot
    console.log('\n[Test 5] Enviando mensaje al chatbot de RRHH...');
    const chatRes = await fetch(`${baseUrl}/chat/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        mensaje: 'Hola, ¿me podrías recordar la política de vacaciones?'
      })
    });
    const chatData = await chatRes.json();
    if (!chatData.ok) throw new Error(`Mensaje fallido: ${chatData.error}`);
    console.log('✔ Respuesta del chatbot recibida:');
    console.log(`   > Chatbot: "${chatData.respuestaIA.mensaje}"`);
    console.log(`   > Emoción detectada por IA: ${chatData.analisis.emocion_detectada} (Estrés: ${chatData.analisis.nivel_estres})`);

    // 6. Probar restricción de roles (Acceder a admin como colaborador - debe dar 403)
    console.log('\n[Test 6] Probando seguridad de roles (Intento acceder a admin como colaborador)...');
    const adminFailRes = await fetch(`${baseUrl}/admin/dashboard`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (adminFailRes.status === 403) {
      const adminFailData = await adminFailRes.json();
      console.log(`✔ Denegado correctamente. Mensaje: "${adminFailData.error}"`);
    } else {
      throw new Error(`Se esperaba código de estado 403, se recibió: ${adminFailRes.status}`);
    }

    // 7. Probar login de RRHH
    console.log('\n[Test 7] Iniciando sesión como RRHH...');
    const loginHRRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        correo: 'rrhh@company.com',
        contrasena: 'rrhh123'
      })
    });
    const loginHRData = await loginHRRes.json();
    if (!loginHRData.ok) throw new Error(`El login de RRHH falló: ${loginHRData.error}`);
    const hrToken = loginHRData.token;
    console.log('✔ Login de RRHH exitoso.');

    // 8. Probar Dashboard Administrativo (Debe ser exitoso con token RRHH)
    console.log('\n[Test 8] Consultando métricas del Dashboard como RRHH...');
    const adminRes = await fetch(`${baseUrl}/admin/dashboard`, {
      headers: { 'Authorization': `Bearer ${hrToken}` }
    });
    const adminData = await adminRes.json();
    if (!adminData.ok) throw new Error(`No se pudo obtener métricas del dashboard: ${adminData.error}`);
    console.log('✔ Métricas recuperadas exitosamente:');
    console.log(`   - Usuarios Activos: ${adminData.metricas.usuarios.activos}`);
    console.log(`   - Alertas de Riesgo Pendientes: ${adminData.metricas.alertas.pendientes}`);
    console.log(`   - Calificación Promedio Clima: ${adminData.metricas.climaGeneral.satisfaccion}/5.00`);
    console.log(`   - Emociones más comunes:`, adminData.metricas.emocionesFrecuentes.checkins.map(e => `${e.emocion_principal} (${e.cantidad})`).join(', '));

    console.log('\n======================================================');
    console.log('🎉 TODOS LOS TESTS DE INTEGRACIÓN COMPLETADOS CON ÉXITO');
    console.log('======================================================');

  } catch (error) {
    console.error('\n❌ ERROR DURANTE LOS TESTS:', error.message);
    process.exitCode = 1;
  } finally {
    server.close(() => {
      console.log('[Test] Servidor cerrado.');
      process.exit(process.exitCode || 0);
    });
  }
};

runTests();
