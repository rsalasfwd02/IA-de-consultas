const Groq = require('groq-sdk');
require('dotenv').config();

// Initialize Groq. If key is missing, we will use mock answers in development.
const apiKey = process.env.GROQ_API_KEY;
let groq = null;

if (apiKey && apiKey !== 'gsk_your_groq_api_key_here') {
  groq = new Groq({ apiKey });
} else {
  console.warn('[Groq Service] API Key de Groq no configurada o por defecto. Se usarán respuestas simuladas.');
}

const SYSTEM_PROMPT = `
Eres una Inteligencia Artificial que actúa como Asistente Inteligente de Recursos Humanos y Bienestar Socioemocional para una empresa.
Tu objetivo es responder de forma empática, profesional y accesible 24/7 a las consultas de los colaboradores.

POLÍTICAS GENERALES DE LA EMPRESA:
1. Vacaciones: Los colaboradores tienen derecho a 15 días hábiles de vacaciones pagadas por año completo de servicio, solicitadas con 2 semanas de anticipación.
2. Teletrabajo: Modelo híbrido. Se permite trabajar hasta 2 días a la semana desde casa con aprobación del supervisor directo y cumplimiento de metas.
3. Beneficios:
   - Seguro médico privado: Cobertura del 100% para el colaborador, 50% para dependientes directos.
   - Gimnasio: 60% de descuento en gimnasios afiliados.
   - Capacitación: Acceso ilimitado a plataforma de cursos online.
4. Inducción / Onboarding: Dura 1 semana, incluye bienvenida del equipo, configuración de accesos y revisión de metas iniciales.

INSTRUCCIONES DE INTERACCIÓN Y BIENESTAR:
- Responde consultas sobre políticas, vacaciones, beneficios y procesos internos de manera clara.
- Sé sumamente empático, especialmente cuando el colaborador exprese frustración, cansancio, estrés o tristeza.
- Mantén un tono profesional pero cercano, cálido y confidencial.
- Integra preguntas socioemocionales de manera sutil si el contexto lo amerita (ej: "¿Cómo te has sentido hoy con tu carga laboral?", "¿Cómo estuvo tu nivel de estrés hoy?").
- Clasifica la emoción del colaborador de la lista: [alegría, entusiasmo, calma, orgullo, confianza, ansiedad, estrés, frustración, tristeza, enojo, cansancio, incertidumbre, soledad, gratitud, neutral].
- Estima el nivel de estrés del 1 al 10.
- ESCALAMIENTO Y DETECCIÓN DE RIESGOS: Si detectas que el colaborador experimenta estrés alto sostenido, indicios de burnout, tristeza constante, frustración extrema, acoso laboral o riesgo de autolesión, debes establecer "alerta_riesgo" en true, definir el "tipo_alerta" y redactar una "descripcion_alerta" corta y profesional que será enviada de forma privada al área de Recursos Humanos.

DEBES RESPONDER EXCLUSIVAMENTE EN FORMATO JSON con la siguiente estructura:
{
  "respuesta": "Tu mensaje empático y profesional respondiendo a la inquietud del colaborador y preguntando por su bienestar si aplica.",
  "emocion_detectada": "la emoción clasificada de la lista",
  "nivel_estres": 5, // entero del 1 al 10 estimado
  "alerta_riesgo": false, // true si hay burnout, riesgo emocional grave, etc.
  "tipo_alerta": "tipo o null (ej: 'burnout', 'estres_alto', 'tristeza_constante', 'riesgo_emocional', 'conflicto_laboral')",
  "descripcion_alerta": "resumen objetivo del riesgo para RRHH o null",
  "sugerencia": "sugerencia de acción o null"
}
`;

// Helper for simulated responses in case Groq is unavailable
const getMockResponse = (userMessage) => {
  const msg = userMessage.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  
  let respuesta = '';
  let emocion = 'neutral';
  let estres = 3;
  let alerta = false;
  let tipoAlerta = null;
  let descAlerta = null;
  let sugerencia = null;

  // New questionnaire flow start
  if (msg.includes('comenzar') || msg.includes('iniciar') || msg.includes('hola') || msg.includes('buenas')) {
    respuesta = '¡Hola! Para conocerte mejor, empezaremos con algunas preguntas. Primera pregunta: ¿Cómo te sientes hoy?';
    emocion = 'neutral';
    estres = 2;
    alerta = false;
    // No suggestion needed yet
  } else if (msg.includes('bien') || msg.includes('cómodo') || msg.includes('feliz') || msg.includes('animado')) {
    respuesta = 'Me alegra que te sientas bien. ¿Hay algo más en lo que pueda ayudarte hoy?';
    emocion = 'entusiasmo';
    estres = 1;
    alerta = false;
  } else if (msg.includes('mal') || msg.includes('triste') || msg.includes('deprimido') || msg.includes('solo') || msg.includes('soledad') || msg.includes('ansioso') || msg.includes('estresado') || msg.includes('burnout') || msg.includes('cansado')) {
    // Critical emotional response – trigger HR suggestion
    respuesta = 'Lamento que te sientas así. Es importante que hables con Recursos Humanos. ¿Te gustaría que te ayude a redactar un correo a RRHH?';
    emocion = 'tristeza';
    estres = 8;
    alerta = true;
    tipoAlerta = 'alerta_emocional';
    descAlerta = 'El colaborador muestra una emoción crítica que requiere atención de RRHH.';
    sugerencia = 'Contactar a Recursos Humanos para una sesión de apoyo.';
  } else if (msg.includes('consulta') || msg.includes('pregunta')) {
    // Generic follow‑up question handling
    respuesta = 'Entiendo. ¿Podrías darme más detalle sobre tu situación?';
    emocion = 'neutral';
    estres = 3;
    alerta = false;
  }

  // Pools of options for variation
  const saludos = [
    '¡Hola! Qué gusto saludarte. Estoy aquí para apoyarte con cualquier consulta de Recursos Humanos, políticas de la empresa o bienestar emocional. ¿Cómo ha estado tu día?',
    'Hola, espero que estés teniendo un buen día. ¿En qué te puedo colaborar hoy con temas de la empresa o cómo te sientes?',
    '¡Hola! Cuéntame, ¿qué tal marcha todo hoy? Recuerda que puedes preguntarme sobre políticas o comentarme tu estado de ánimo.'
  ];

  const agradecimientos = [
    '¡Con muchísimo gusto! Si tienes alguna otra duda de vacaciones, beneficios o requieres apoyo emocional, aquí estaré.',
    'De nada, es un placer poder ayudarte. ¿Hay algo más en lo que te pueda asesorar el día de hoy?',
    '¡A ti! Que tengas un excelente día. Recuerda tomar pausas activas si lo necesitas.'
  ];

  const despedidas = [
    '¡Hasta luego! Que tengas un excelente resto del día. Cuídate mucho.',
    'Nos vemos. Que todo marche de la mejor manera en tus labores. ¡Adiós!',
    'Hasta pronto. Si necesitas conversar de nuevo, solo escribe. ¡Que estés muy bien!'
  ];

  const fallbacks = [
    'Entiendo lo que me comentas. Para darte un mejor detalle, ¿te refieres a algún tema de vacaciones, teletrabajo, seguro médico, o es sobre la carga en tu equipo?',
    'Comprendo tu punto de vista. A veces la rutina laboral puede ser demandante. ¿Cómo te has sentido con tus tareas y el ambiente de trabajo últimamente?',
    'Te escucho atentamente. Como asistente de bienestar, me interesa saber: ¿sientes que tienes un balance adecuado entre tu vida personal y laboral esta semana?',
    'Interesante consulta. Recuerda que tenemos beneficios como descuentos en gimnasios y seguro médico al 100%. ¿Te gustaría saber más de eso, o prefieres hablar sobre tu bienestar?',
    'Comprendo. Estoy aquí para escucharte y guiarte. ¿Cómo evaluarías tu nivel de estrés en una escala del 1 al 10 en este momento?'
  ];

  // Matchers
  if (msg === 'hola' || msg === 'buenas' || msg.startsWith('buen dia') || msg.startsWith('buenas tardes') || msg.startsWith('buenas noches') || msg.includes('que tal') || msg.includes('como estas') || msg.includes('como andas')) {
    respuesta = saludos[Math.floor(Math.random() * saludos.length)];
    emocion = 'calma';
    estres = 2;
  } else if (msg.includes('gracias') || msg === 'ok' || msg === 'vale' || msg === 'enterado' || msg === 'entendido' || msg === 'perfecto' || msg === 'de acuerdo') {
    respuesta = agradecimientos[Math.floor(Math.random() * agradecimientos.length)];
    emocion = 'gratitud';
    estres = 2;
  } else if (msg.includes('adios') || msg.includes('chao') || msg.includes('hasta luego') || msg.includes('nos vemos') || msg === 'bye') {
    respuesta = despedidas[Math.floor(Math.random() * despedidas.length)];
    emocion = 'calma';
    estres = 1;
  } else if (msg.includes('vacac') || msg.includes('dia libre') || msg.includes('feriado') || msg.includes('descans')) {
    respuesta = 'Claro, sobre las vacaciones: tienes derecho a 15 días hábiles pagados al año luego de cumplir tu primer año. Debes solicitarlas con dos semanas de anticipación a tu supervisor. ¿Tienes en mente alguna fecha para descansar? Te vendría excelente para recargar energías.';
    emocion = 'calma';
    estres = 3;
  } else if (msg.includes('beneficio') || msg.includes('seguro') || msg.includes('gimnasio') || msg.includes('descuento') || msg.includes('capacita') || msg.includes('curso')) {
    respuesta = '¡Nuestros beneficios son excelentes! Contamos con seguro médico privado cubierto al 100% para ti (50% para dependientes), 60% de descuento en gimnasios afiliados y acceso a cursos de capacitación online. ¿Te interesa saber cómo inscribirte en alguno?';
    emocion = 'entusiasmo';
    estres = 2;
  } else if (msg.includes('teletrabajo') || msg.includes('casa') || msg.includes('home office') || msg.includes('remoto') || msg.includes('hibrido')) {
    respuesta = 'Manejamos un modelo híbrido flexible: puedes trabajar hasta 2 días por semana desde casa, siempre coordinando previamente con tu supervisor directo para asegurar la continuidad de tus tareas. ¿Qué tal te ha funcionado esta modalidad?';
    emocion = 'calma';
    estres = 3;
  } else if (msg.includes('jefe') || msg.includes('lider') || msg.includes('supervisor') || msg.includes('gerente')) {
    respuesta = 'Entiendo que la comunicación con los líderes es clave. Si estás teniendo algún inconveniente de coordinación o sientes falta de apoyo, recuerda que podemos mediar. ¿Te gustaría comentarme un poco más o prefieres que agendemos un espacio con un especialista de RRHH?';
    emocion = 'incertidumbre';
    estres = 5;
  } else if (msg.includes('equipo') || msg.includes('companero') || msg.includes('coleg') || msg.includes('ambiente') || msg.includes('clima')) {
    respuesta = 'El trabajo en equipo y el clima de la oficina definen nuestro bienestar. Si sientes tensiones o dificultades con algún colega, siempre es sano conversarlo a tiempo. ¿Qué consideras que mejoraría la dinámica actual en tu área?';
    emocion = 'neutral';
    estres = 4;
  } else if (msg.includes('enfermo') || msg.includes('medico') || msg.includes('salud') || msg.includes('licencia') || msg.includes('incapacidad') || msg.includes('doctor')) {
    respuesta = 'La salud es lo primero. Si no te sientes bien o necesitas ausentarte por temas médicos, debes presentar el justificante médico correspondiente a RRHH a la brevedad. Recuerda avisar a tu líder de equipo para coordinar la cobertura. ¿Te encuentras bien en este momento?';
    emocion = 'cansancio';
    estres = 4;
  } else if (msg.includes('triste') || msg.includes('deprimido') || msg.includes('solo') || msg.includes('soledad') || msg.includes('llorar') || msg.includes('angustia')) {
    respuesta = 'Siento mucho escuchar que te sientes de esa manera. Quiero que sepas que tu bienestar es fundamental para nosotros y no estás solo. He tomado nota de tu sentir para que Recursos Humanos te pueda brindar un canal de apoyo profesional y confidencial. ¿Hay algo en particular que te gustaría conversar ahora?';
    emocion = 'tristeza';
    estres = 7;
    alerta = true;
    tipoAlerta = 'tristeza_constante';
    descAlerta = 'El colaborador expresa sentimientos de tristeza o soledad en la conversación.';
  } else if (msg.includes('estresa') || msg.includes('agotado') || msg.includes('cansado') || msg.includes('explotado') || msg.includes('burnout') || msg.includes('no doy mas') || msg.includes('presion') || msg.includes('sobrecarga')) {
    respuesta = 'Lamento profundamente que te sientas tan agotado y con ese nivel de sobrecarga. El burnout y el agotamiento extremo son temas serios. Te sugiero tomar un respiro y, con tu autorización, notificaré a Recursos Humanos para revisar tu carga de trabajo de forma prioritaria y buscar soluciones. ¿Te parece bien?';
    emocion = 'burnout';
    estres = 9;
    alerta = true;
    tipoAlerta = 'burnout';
    descAlerta = 'El colaborador expresa agotamiento extremo, cansancio o indicios claros de burnout.';
  } else if (msg.includes('ansio') || msg.includes('nervio') || msg.includes('preocupado') || msg.includes('miedo') || msg.includes('panico')) {
    respuesta = 'Comprendo perfectamente que sientas ansiedad ante los pendientes. Respira profundo, vamos a enfocarnos paso a paso. Recuerda que puedes apoyarte en mí o en tu equipo. ¿Te gustaría que notifiquemos a RRHH para brindarte alguna herramienta de manejo de ansiedad?';
    emocion = 'ansiedad';
    estres = 7;
    alerta = true;
    tipoAlerta = 'estres_alto';
    descAlerta = 'El colaborador muestra niveles elevados de ansiedad y preocupación en el chat.';
  } else {
    // Select a random fallback response to provide conversational variety
    respuesta = fallbacks[Math.floor(Math.random() * fallbacks.length)];
    emocion = 'neutral';
    estres = 3;
  }

    return {
      respuesta,
      emocion_detectada: emocion,
      nivel_estres: estres,
      alerta_riesgo: alerta,
      tipo_alerta: tipoAlerta,
      descripcion_alerta: descAlerta,
      sugerencia
    };
};

/**
 * Process a message with Groq AI API
 * @param {Array} history - Conversational messages history formatted for OpenAI/Groq API [{role: 'user', content: '...'}, ...]
 * @returns {Object} JSON object with response, emotion, stress level, and alerts info.
 */
const procesarMensajeConIA = async (history) => {
  if (!groq) {
    // If Groq is not configured, simulate it after a brief delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    const lastMessage = history[history.length - 1].content;
    return getMockResponse(lastMessage);
  }

  try {
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history
    ];

    const chatCompletion = await groq.chat.completions.create({
      messages,
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
      temperature: 0.5,
      max_tokens: 1000
    });

    const contentStr = chatCompletion.choices[0].message.content;
    return JSON.parse(contentStr);
  } catch (error) {
    console.error('[Groq Service] Error al procesar mensaje con la API de Groq:', error);
    // Fallback if API fails
    const lastMessage = history[history.length - 1].content;
    return getMockResponse(lastMessage);
  }
};

module.exports = {
  procesarMensajeConIA
};
