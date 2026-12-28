# Ai Labs — copy en español

Borrador del 1 nov 2026, escrito desde `docs/narrativa-y-mapa.md`. Es el texto
que va a entrar en `src/content/es.ts` y `service-pages-es.ts` cuando aterrice
la poda técnica. Las respuestas de Walter del 1 nov 2026 ya están aplicadas;
lo que sigue entre corchetes es lo único pendiente. Presupuestos: H1 55, lead
160, título de sección 40,
línea de tarjeta 120, respuesta 220, cinco preguntas por página.

## Chrome

**Header**

- Servicios (desplegable): "Automatización y software", "Diagnóstico de IA",
  "Capacitación para equipos"
- "Eventos"
- Botón: "Agendar diagnóstico" → `/agendar`

**Footer**

- Línea de marca: "Automatización, software a medida y capacitación en IA para
  empresas en El Salvador."
- Columna Servicios: "Automatización y software", "Diagnóstico de IA",
  "Capacitación para equipos", "Cómo trabajamos"
- Columna Ai Labs: "Talleres y eventos", "Agendar un diagnóstico",
  "Guía de marca" → `/brand`, "Escribinos por WhatsApp" `[opcional: solo si hay número de negocio]`
- Legal: "Términos", "Privacidad"
- Ubicación: "Hecho en San Salvador, El Salvador"
- Redes: LinkedIn, Instagram, TikTok, X (sin cambios)

**404**

- Título: "Esa página no existe"
- Cuerpo: "Volvé al inicio o agendá un diagnóstico."
- Botones: "Ir al inicio", "Agendar diagnóstico"

## Home `/`

- Meta title: "Ai Labs · Automatización, software e IA para empresas"
- Meta description: "Somos una empresa de IA en El Salvador. Automatizamos procesos, hacemos software a medida y capacitamos equipos. Agendá un diagnóstico de 30 minutos."

### Hero

- Eyebrow: "Ai Labs · San Salvador"
- H1: "Menos trabajo manual en tu empresa. Más control."
- H1 alternativa: "Automatizá tu operación con IA y software a medida."
- Lead: "Diseñamos e implementamos automatizaciones y software a medida para empresas en El Salvador, y preparamos a tu equipo para operarlos sin depender de nosotros."
- CTA primario: "Agendá un diagnóstico de 30 minutos" → `/agendar`
- CTA secundario: "Ver cómo trabajamos" → `#metodo`

### Programas de comunidad

Franja justo bajo el hero, con las marcas en halftone que ya existen. Es la
prueba principal del sitio y por eso va primero. Claude no es uno de esos programas: va
separado, como herramienta con la que trabajamos.

- Label: "Somos miembros de los programas de comunidad de"
- Marcas: SpaceXAI, OpenAI, Codex, Cognition, Cursor, Mistral, ElevenLabs, Notion. Cursor y Cognition necesitan marca nueva en `assets/logos` y `pnpm halftone:logos`.
- Separador: "y trabajamos con" + marca de Claude
- Cuerpo: "Ser miembros nos da línea directa con sus equipos, formación de su parte, acceso temprano a lo que viene y más criterio para guiar a quien las usa."
- Cifra, única: "Más de 60" / "eventos de IA desde 2025"

### Ofertas

- Label: "Qué hacemos"
- Título: "Tres formas de trabajar con nosotros"
- Intro: "Todas empiezan por un diagnóstico de 30 minutos."
- Tarjeta 1, título: "Automatización y software a medida"
- Tarjeta 1, línea: "Conectamos tus herramientas, automatizamos lo repetitivo y construimos lo que falta."
- Tarjeta 1, ejemplos: "Reportes, seguimiento comercial, cotizaciones, facturación, inventario."
- Tarjeta 1, link: "Ver automatización" → `/automatizacion-ia-el-salvador`
- Tarjeta 2, título: "Diagnóstico de IA"
- Tarjeta 2, línea: "En una sesión revisamos tu proceso y elegimos por dónde empezar."
- Tarjeta 2, link: "Ver diagnóstico" → `/consultoria-de-ia-el-salvador`
- Tarjeta 3, título: "Capacitación para equipos"
- Tarjeta 3, línea: "De un Learning Day de cuatro horas a un bootcamp de varios días, sobre el trabajo real del equipo."
- Tarjeta 3, link: "Ver capacitación" → `/capacitacion-ia-el-salvador`

### Cómo trabajamos `#metodo`

- Label: "Cómo trabajamos"
- Título: "El proceso antes que la herramienta"
- Cuerpo: "Empezamos por entender cómo se hace el trabajo hoy. Después acordamos con vos el alcance y la cotización antes de tocar nada."
- Paso 1, título: "Entender"
- Paso 1, cuerpo: "Revisamos cómo se hace el trabajo hoy, quién participa y dónde se traba."
- Paso 2, título: "Priorizar"
- Paso 2, cuerpo: "Elegimos una mejora que valga la pena y acordamos el alcance."
- Paso 3, título: "Implementar"
- Paso 3, cuerpo: "Construimos, integramos y dejamos al equipo operando, con documentación."

### Preguntas

- Título: "Lo que suelen preguntarnos"
- P1: "¿Cuánto cuesta?"
- R1: "El diagnóstico de 30 minutos no tiene costo. Después te damos el alcance y la cotización antes de empezar."
- P2: "¿Mi equipo necesita saber programar?"
- R2: "No. Trabajamos con equipos de ventas, operaciones y administración. Lo que construimos se opera desde las herramientas que ya usan."
- P3: "¿Qué pasa con nuestros datos?"
- R3: "Tus datos se quedan en tus cuentas y herramientas. Antes de empezar acordamos por escrito qué información tocamos y qué no."
- P4: "¿Cuánto tarda?"
- R4: "El diagnóstico, 30 minutos. El resto depende del proceso y de las integraciones. En el diagnóstico te damos una estimación."
- P5: "¿Qué pasa cuando terminan?"
- R5: "Tu equipo queda operando, con documentación y acceso a todo lo que hicimos. Si querés, acordamos un soporte a la medida de la herramienta."

### Agenda

- Título: "Agendá un diagnóstico de 30 minutos"
- Cuerpo: "Contanos qué proceso te quita tiempo. Salís de la sesión con una recomendación concreta, la contrates o no."
- CTA primario: "Elegir fecha y hora" → `/agendar`
- CTA secundario: "Escribinos por WhatsApp" `[opcional: solo si hay número de negocio]`

## Automatización `/automatizacion-ia-el-salvador`

- Meta title: "Automatización con IA para empresas en El Salvador | Ai Labs"
- Meta description: "Automatización de procesos con IA y software a medida para empresas en El Salvador, para el trabajo que hoy vive en WhatsApp, Excel y correo."
- Eyebrow: "Automatización y software a medida"
- H1: "Automatización de procesos con IA y software a medida"
- Lead: "Conectamos tus herramientas, automatizamos lo repetitivo y construimos el software que te falta. Con revisión humana y documentación."
- CTA: "Agendá un diagnóstico de 30 minutos"

### Para quién es

- Título: "Para quién es"
- Línea: "Equipos que copian información entre sistemas a mano."
- Línea: "Operaciones que necesitan velocidad sin perder control de las decisiones."
- Línea: "Empresas que quieren un sistema propio en vez de otra suscripción."

### Para quién no es

- Título: "Para quién no es"
- Línea: "Si buscás reemplazar al equipo en vez de mejorar cómo trabaja."
- Línea: "Si el proceso todavía no está claro. Ahí conviene empezar por el diagnóstico."

### Qué incluye

- Título: "Qué incluye"
- Ítem 1, título: "Encaje con el proceso"
- Ítem 1, cuerpo: "El flujo respeta las herramientas, los datos y las responsabilidades que ya existen."
- Ítem 2, título: "Integraciones"
- Ítem 2, cuerpo: "Conectamos las herramientas que el equipo ya usa para que la información no se copie a mano."
- Ítem 3, título: "Revisión humana"
- Ítem 3, cuerpo: "Definimos dónde la IA asiste, qué se automatiza y qué decisiones siguen en manos del equipo."
- Ítem 4, título: "Entrega y transferencia"
- Ítem 4, cuerpo: "Entregamos el flujo, las integraciones y la documentación para que el equipo pueda operarlo."

### Cómo lo hacemos

- Título: "Cómo lo hacemos"
- Paso 1, título: "Entender el proceso"
- Paso 1, cuerpo: "Mapeamos entradas, decisiones, fricción y el resultado esperado."
- Paso 2, título: "Diseñar la intervención"
- Paso 2, cuerpo: "Definimos qué asistir, qué automatizar y qué mantener humano."
- Paso 3, título: "Implementar y transferir"
- Paso 3, cuerpo: "Integramos, documentamos y dejamos al equipo listo para operar."

### Ejemplo

- Título: "Un proceso, antes y después"
- Cuerpo: `[caso real pendiente]`

### Preguntas

- Título: "Preguntas sobre automatización"
- P1: "¿Qué es la automatización de procesos con IA?"
- R1: "Es diseñar flujos que conectan herramientas, datos y personas, como reportes, cotizaciones o seguimiento comercial, y definir qué hace la IA y qué decide el equipo."
- P2: "¿Automatización o software a medida?"
- R2: "Si tus herramientas ya tienen lo que necesitás y solo falta conectarlas, es automatización. Si falta una pieza que ninguna herramienta te da, la construimos."
- P3: "¿La IA reemplaza al equipo?"
- R3: "No. Diseñamos cada flujo con revisión humana donde hace falta. La IA asiste o automatiza pasos, y las decisiones importantes siguen en manos del equipo."
- P4: "¿Con qué herramientas se integra?"
- R4: "Partimos de las herramientas que el equipo ya usa. Definimos las integraciones después de entender el proceso."
- P5: "¿Cuánto cuesta automatizar un proceso?"
- R5: "Depende del proceso y de las integraciones. Después del diagnóstico te damos el alcance y la cotización antes de empezar."

### Agenda

- Título: "¿Qué proceso querés mejorar?"
- Cuerpo: "Contanos cómo funciona hoy y dónde se traba. Lo revisamos con vos en 30 minutos."
- CTA: "Agendá un diagnóstico"

## Consultoría `/consultoria-de-ia-el-salvador`

- Meta title: "Consultoría de IA en El Salvador | Ai Labs"
- Meta description: "Consultoría de IA en El Salvador para empresas: un diagnóstico de 30 minutos sin costo y una revisión de tu proceso con tu equipo para elegir una mejora."
- Eyebrow: "Diagnóstico de IA"
- H1: "Consultoría de IA en El Salvador"
- Lead: "Un diagnóstico de 30 minutos y después una revisión de tu proceso con tu equipo, para elegir una mejora que valga la pena."
- CTA: "Agendá un diagnóstico de 30 minutos"

### Para quién es

- Título: "Para quién es"
- Línea: "Dueños y gerentes que quieren usar IA y no saben por dónde empezar."
- Línea: "Equipos con un proceso que duele y varias ideas de cómo arreglarlo."
- Línea: "Empresas que ya probaron herramientas de IA y no les cambió nada."

### Para quién no es

- Título: "Para quién no es"
- Línea: "Si ya sabés exactamente qué construir, andá directo a automatización."
- Línea: "Si querés una charla general sobre IA, mirá nuestros talleres."

### Qué incluye

- Título: "Qué incluye"
- Ítem 1, título: "Diagnóstico de 30 minutos"
- Ítem 1, cuerpo: "Una videollamada sin costo, o una visita si estás cerca, para entender tu operación y decidir si tiene sentido seguir."
- Ítem 2, título: "Revisión del proceso"
- Ítem 2, cuerpo: "Una sesión con el equipo que hace el trabajo: mapeamos pasos, herramientas y dónde se traba."
- Ítem 3, título: "Priorización"
- Ítem 3, cuerpo: "Elegimos una mejora que valga la pena, definimos el alcance y te damos la cotización antes de empezar."
- Ítem 4, título: "Plan"
- Ítem 4, cuerpo: "Un documento corto con el proceso, la mejora elegida y los pasos para implementarla o capacitar al equipo."

### Cómo lo hacemos

- Título: "Cómo lo hacemos"
- Paso 1, título: "Entender"
- Paso 1, cuerpo: "Revisamos cómo se hace el trabajo hoy, quién participa y dónde se traba."
- Paso 2, título: "Priorizar"
- Paso 2, cuerpo: "Elegimos una mejora que valga la pena y acordamos el alcance."
- Paso 3, título: "Implementar"
- Paso 3, cuerpo: "Construimos el flujo o preparamos al equipo, con la documentación que necesita."

### Preguntas

- Título: "Preguntas sobre consultoría"
- P1: "¿Qué hace un consultor de IA?"
- R1: "Un consultor de inteligencia artificial revisa cómo trabaja tu empresa, encuentra dónde ayuda la IA y decide por dónde empezar. Después implementa la mejora o capacita al equipo."
- P2: "¿Cuánto cuesta una consultoría en IA?"
- R2: "El diagnóstico de 30 minutos no tiene costo. La revisión y el plan dependen del tamaño del proceso y los cotizamos antes de empezar."
- P3: "¿Necesito tener claro qué quiero?"
- R3: "No. Para eso es el diagnóstico. Alcanza con saber qué parte del trabajo te quita más tiempo o te da más problemas."
- P4: "¿Qué recibo al final?"
- R4: "Un documento corto con el proceso mapeado, la mejora elegida, el alcance y la cotización. Es tuyo, lo implementes con nosotros o no."
- P5: "¿Trabajan solo en San Salvador?"
- R5: "No. Trabajamos con empresas de todo El Salvador y también fuera del país. El diagnóstico es por videollamada y las revisiones pueden ser presenciales si estás cerca."

### Agenda

- Título: "Empezá por el diagnóstico"
- Cuerpo: "Treinta minutos, sin costo. Salís con una recomendación concreta, la contrates o no."
- CTA: "Elegir fecha y hora"

## Capacitación `/capacitacion-ia-el-salvador`

- Meta title: "Capacitación en IA para empresas en El Salvador | Ai Labs"
- Meta description: "Capacitación y cursos de IA para empresas en El Salvador: Learning Day, Build Day y bootcamp para que tus equipos usen IA sobre su propio trabajo."
- Eyebrow: "Capacitación para equipos"
- H1: "Capacitación en IA para equipos"
- Lead: "Learning Day, Build Day y bootcamp para que gerentes y equipos comerciales usen IA con criterio, sobre su propio trabajo."
- CTA: "Agendá una llamada"

### Formatos

El plan de cada formato, con público, duración y orden de lanzamiento, está en
`docs/narrativa-y-mapa.md`, sección 5.

- Título: "Formatos"
- Formato 1, título: "Learning Day"
- Formato 1, cuerpo: "Cuatro horas con tu equipo, sobre sus tareas reales. Se van con plantillas que usan al día siguiente."
- Formato 2, título: "Build Day"
- Formato 2, cuerpo: "Un día en cohorte abierta con otras empresas: llegás con un proceso y salís con un prototipo y un caso de negocio."
- Formato 3, título: "Bootcamp"
- Formato 3, cuerpo: "Dos días o más con tu equipo: el prototipo queda funcionando, integrado y documentado, y el equipo listo para operarlo."
- Formato 4, título: "Talleres públicos"
- Formato 4, cuerpo: "Sesiones abiertas en San Salvador para cualquier profesional. Son la forma más fácil de conocernos."
- Formato 4, link: "Ver próximos talleres" → `/events`

### Para quién es

- Título: "Para quién es"
- Línea: "Gerentes y equipos comerciales que quieren usar IA en su trabajo con criterio."
- Línea: "Equipos de operaciones y administración que necesitan una base común."
- Línea: "Direcciones que quieren decidir con información antes de invertir en IA."

### Para quién no es

- Título: "Para quién no es"
- Línea: "Si buscás formación en programación o investigación en IA."
- Línea: "Si buscás un certificado sin práctica sobre tu propio trabajo."

### Cómo se arma

- Título: "Cómo se arma"
- Paso 1, título: "Entender"
- Paso 1, cuerpo: "Revisamos qué hace el equipo, con qué herramientas y dónde pierde tiempo."
- Paso 2, título: "Practicar"
- Paso 2, cuerpo: "Trabajamos sobre casos reales del equipo, con ejercicios que se pueden repetir al día siguiente."
- Paso 3, título: "Operar"
- Paso 3, cuerpo: "Dejamos criterios de revisión y documentación para que la mejora se sostenga."

### Preguntas

- Título: "Preguntas sobre capacitación"
- P1: "¿Qué es una capacitación práctica en IA?"
- R1: "Enseña a usar la inteligencia artificial en las tareas reales de cada persona o equipo, con criterio para saber cuándo usarla, cómo revisar el resultado y cómo operarla."
- P2: "¿Necesito saber programar?"
- R2: "No. Pensamos la formación para perfiles de negocio y usamos lenguaje claro. Nos enfocamos en aplicar IA a tareas reales con criterio."
- P3: "¿Sirve si mi equipo no es técnico?"
- R3: "Sí. La mayoría de los equipos con los que trabajamos son de ventas, operaciones y administración. Practican con sus propias tareas."
- P4: "¿Cuánto cuesta?"
- R4: "Los talleres públicos muestran su precio en cada evento. Las capacitaciones para equipos dependen del formato y las cotizamos después de una llamada."
- P5: "¿Tienen cursos de IA abiertos, sin empresa?"
- R5: "Sí. Los talleres públicos son para cualquier profesional. Los próximos están en Eventos y los avisamos por WhatsApp."

### Agenda

- Título: "¿Querés preparar a tu equipo?"
- Cuerpo: "Contanos qué hace tu equipo y qué quiere mejorar. Lo vemos en una llamada de 30 minutos."
- CTA: "Agendá una llamada"

## Eventos `/events`

- Meta title: "Talleres y eventos de IA en San Salvador | Ai Labs"
- Meta description: "Talleres y eventos para aprender IA en El Salvador, organizados por Ai Labs desde 2025. Publicamos los próximos en Luma y los avisamos por WhatsApp."
- Label: "Eventos"
- H1: "Talleres y eventos de IA en San Salvador"
- Intro: "Talleres, cafés y meetups para aprender IA, desde 2025. Las fechas salen en Luma, pero en WhatsApp te enterás antes."
- Pista 1, título: "Para equipos y líderes"
- Pista 1, cuerpo: "Desayunos ejecutivos, masterclasses y demo days donde ves automatizaciones funcionando."
- Pista 2, título: "Para builders"
- Pista 2, cuerpo: "Labs, meetups y hackathons con las herramientas que usamos a diario."
- Próximos: "Próximos"
- Anteriores: "Anteriores"
- Vacío: "Todavía no hay fecha para el próximo. Cuando la tengamos, sale primero en el grupo de WhatsApp."
- Luma: "Ver en Luma"
- Comunidad, título: "Comunidad de WhatsApp"
- Comunidad, cuerpo: "Avisamos ahí cada taller antes que en redes, y entrar es gratis."
- Comunidad, CTA: "Unirme en WhatsApp"
- Comunidad, nota: "Se abre WhatsApp y puede pedir aprobación."
- Puente, título: "¿Querés un taller así con tu equipo?"
- Puente, CTA: "Agendá un diagnóstico de 30 minutos"
- Fotos, crédito: "Fotos de nuestros eventos en San Salvador."

### Páginas de eventos `/events/<evento>`

Fuentes: los anuncios en Luma y, en Grok Bot for Business, sus seis charlas; las cifras, el reporte del 24 dic 2026, menos la asistencia del Hackathon, que la dio Walter; los resultados de Supabase, su sitio. Walter aprobó publicarlas el 24 dic 2026.

- Lista en `/events`, título: "Así fueron los más grandes"
- Datos: "Cuándo / Dónde / Para quién / Con"
- Luma: "Ver el anuncio en Luma"
- Cierre, título: "¿Querés algo así con tu equipo?"
- Cierre, cuerpo: "Armamos talleres en tu empresa sobre el trabajo real de tu equipo. Empezamos con un diagnóstico gratis de 30 minutos."
- Cierre, CTA: "Agendar diagnóstico"
- Otros eventos: "Otros eventos / Todos los eventos"

#### DevDay Exchange `/events/devday-exchange-san-salvador`

- Meta title: "DevDay Exchange San Salvador 2026 | Ai Labs"
- Meta description: "307 personas se juntaron en la Biblioteca Nacional para ver lo nuevo de DevDay en español, construir con Codex y conocer proyectos hechos en El Salvador."
- En la lista: "DevDay Exchange. Octubre de 2026, Biblioteca Nacional"
- H1: "DevDay Exchange en la Biblioteca Nacional"
- Lead: "Una tarde para ponerse al día con lo que OpenAI lanzó en DevDay, en español, y ver qué se está construyendo con Codex en El Salvador."
- Cuándo: "Sábado 24 de octubre de 2026, de 3:00 a 7:00 p. m."
- Dónde: "Biblioteca Nacional de El Salvador (BINAES), San Salvador"
- Para quién: "Developers, founders, estudiantes y gente de producto"
- Cifra: "octubre: 307 personas, de 430 inscritos"
- Historia, título: "Cómo fue la tarde"
- Historia 1, título: "Lo nuevo, en español"
- Historia 1, cuerpo: "Resumimos los lanzamientos de DevDay para quien ya construye con IA y para quien va empezando."
- Historia 2, título: "De idea a código"
- Historia 2, cuerpo: "Hicimos un build ligero con Codex, de una idea a algo funcionando en minutos."
- Historia 3, título: "Demos y terraza"
- Historia 3, cuerpo: "Builders salvadoreños mostraron sus proyectos y cerramos con dos horas en la terraza."
- Respuestas, título: "Qué querían llevarse"
- Respuestas, nota: "Lo que marcaron los 430 inscritos. Cada quien podía elegir varias opciones."
- Respuestas: "Ideas para usar IA en su trabajo 58% / Conocer gente de la comunidad 57% / Enterarse de lo nuevo de DevDay 50% / Trabajo u oportunidades 36% / Equipo o cofundador 14% / Contratar talento 3%"

#### Cursor Buildathon `/events/cursor-buildathon-san-salvador`

- Meta title: "Cursor Buildathon San Salvador, 24 horas | Ai Labs"
- Meta description: "Se inscribieron 763 personas y entraron 208: 24 horas en San Salvador para construir un proyecto con IA desde cero, contar el proceso y cerrar con una demo."
- En la lista: "Cursor Buildathon. Julio de 2026, Universidad Francisco Gavidia"
- H1: "Cursor Buildathon: 24 horas desde cero"
- Lead: "Se inscribieron 763 personas y entraron 208. De sábado a domingo, cada equipo empezó de cero, contó su proceso y cerró con una demo."
- Cuándo: "Del sábado 4 al domingo 5 de julio de 2026"
- Dónde: "EBLE, Universidad Francisco Gavidia, San Salvador"
- Para quién: "Quien tuviera una idea, con experiencia o empezando"
- Con: "Cursor, Codex, Cognition, n8n, ElevenLabs y más de veinte marcas"
- Cifra: "julio: 24 horas, 208 personas, de 763 que se inscribieron"
- Historia, título: "Cómo fueron las 24 horas"
- Historia 1, título: "Todo nació ahí"
- Historia 1, cuerpo: "Se valía llegar con una idea; el código, la implementación y la demo se hicieron en el evento."
- Historia 2, título: "Mentoría de la región"
- Historia 2, cuerpo: "Mentores de varios países de Latinoamérica ayudaron en línea con bloqueos, producto y demos."
- Historia 3, título: "Ganó TrapicheLab"
- Historia 3, cuerpo: "En la evaluación pesaron la demo y el proceso, que cada equipo fue contando mientras construía."
- Respuestas, título: "Qué tanto habían usado IA"
- Respuestas, nota: "Respuestas de 207 de los 208 participantes."
- Respuestas: "Mucho, con bastante experiencia 64% / Poco, de vez en cuando 35% / Nunca 1%"

#### Supabase Builder Day `/events/supabase-builder-day-san-salvador`

- Meta title: "Supabase Builder Day San Salvador | Ai Labs"
- Meta description: "San Salvador fue una de las 14 ciudades del Supabase Builder Day: 62 proyectos construidos en 90 minutos y tres finalistas que pasaron a la final global."
- En la lista: "Supabase Builder Day. Diciembre de 2026, Círculo Militar"
- H1: "Supabase Builder Day: 62 proyectos en 90 minutos"
- Lead: "San Salvador fue una de las 14 ciudades del reto. Cada persona construyó sola, con su idea y sus herramientas de IA, hasta que paró el reloj."
- Cuándo: "Jueves 10 de diciembre de 2026, desde las 4:00 p. m."
- Dónde: "Círculo Militar, San Salvador"
- Para quién: "Cualquier nivel, cada persona con su propio proyecto"
- Con: "Supabase y la comunidad de Codex"
- Cifra: "diciembre: 62 proyectos, construidos en 90 minutos"
- Historia, título: "Cómo fue el reto"
- Historia 1, título: "Sin tema fijo"
- Historia 1, cuerpo: "Una app, una herramienta o un juego: cada quien eligió qué hacer antes de que corriera el reloj."
- Historia 2, título: "El público votó"
- Historia 2, cuerpo: "Los votos quedaron ocultos la primera hora y el ranking se vio en vivo hasta el final."
- Historia 3, título: "Tres a la final"
- Historia 3, cuerpo: "Los tres primeros pasaron a la final global, contra los de otras 13 ciudades."
- Podio, título: "Los tres finalistas"
- Podio, nota: "Hubo 463 votos. Los resultados completos están publicados en el sitio de Supabase."
- Lugar 1: "Clicker / Ofrecer un asiento en la ruta que ya hacés / 1.er lugar"
- Lugar 2: "Pasaporte SV / Sellos digitales para recorrer El Salvador / 2.º lugar"
- Lugar 3: "Unstable Diffusion / 3.er lugar"

#### Cursor Hackathon `/events/cursor-hackathon-san-salvador`

- Meta title: "Cursor Hackathon San Salvador 2026 | Ai Labs"
- Meta description: "136 personas pasaron un día en la UCA construyendo con IA en equipos de dos a cuatro, con mentores, demos y jurado, junto a Vudy y The AI Collective."
- En la lista: "Cursor Hackathon. Enero de 2026, UCA"
- H1: "Cursor Hackathon: de la idea a la demo en un día"
- Lead: "Equipos de dos a cuatro personas se juntaron en la UCA para construir con IA desde la mañana, supieran programar o no."
- Cuándo: "Sábado 31 de enero de 2026, desde las 9:00 a. m."
- Dónde: "Universidad Centroamericana (UCA), Antiguo Cuscatlán"
- Para quién: "Programadores, diseñadores, estudiantes y emprendedores"
- Con: "Vudy, The AI Collective, Startup Grind, ampd, PAQ Wallet y la UCA"
- Cifra: "enero: 136 personas, de 163 inscritos"
- Historia, título: "Cómo fue el día"
- Historia 1, título: "Equipos mixtos"
- Historia 1, cuerpo: "Programadores, diseñadores, gente de marketing y emprendedores armaron equipo ahí mismo."
- Historia 2, título: "Mentores a la mano"
- Historia 2, cuerpo: "Gente de Vudy, The AI Collective y la comunidad de Cursor ayudó a destrabar los proyectos."
- Historia 3, título: "Demo y jurado"
- Historia 3, cuerpo: "Cada equipo presentó al cierre. El jurado evaluó innovación, presentación y uso de Cursor."
- Respuestas, título: "A qué se dedicaban"
- Respuestas, nota: "Lo que respondieron los 163 inscritos al registrarse."
- Respuestas: "Programación 55% / Estudio 21% / Emprendimiento 10% / Otra área 9% / Diseño 3% / Marketing 2%"

#### Grok Bot Meetup `/events/grok-bot-meetup-san-salvador`

- Meta title: "Grok Bot Meetup San Salvador 2026 | Ai Labs"
- Meta description: "132 personas llegaron a la Biblioteca Nacional a ver cómo usar Grok Bot en procesos completos: charlas prácticas, instrucciones, contexto y casos de uso."
- En la lista: "Grok Bot Meetup. Septiembre de 2026, Biblioteca Nacional"
- H1: "Grok Bot Meetup en la Biblioteca Nacional"
- Lead: "Una tarde de charlas prácticas para pasar de pedirle tareas sueltas a la IA a darle procesos completos, con gente técnica y de negocio."
- Cuándo: "Sábado 19 de septiembre de 2026, de 3:00 a 7:00 p. m."
- Dónde: "Biblioteca Nacional de El Salvador (BINAES), San Salvador"
- Para quién: "Gente técnica, de producto, ventas, operaciones y negocio"
- Cifra: "septiembre: 132 personas, de 201 inscritos"
- Historia, título: "Cómo fue la tarde"
- Historia 1, título: "Charlas prácticas"
- Historia 1, cuerpo: "Mostramos casos de uso de Grok Bot y cómo darle mejores instrucciones y más contexto."
- Historia 2, título: "Procesos completos"
- Historia 2, cuerpo: "Vimos flujos que toman un proceso y lo llevan de principio a fin con varias herramientas."
- Historia 3, título: "Técnicos y negocio"
- Historia 3, cuerpo: "Quien construye conversó con quien conoce el problema desde ventas, diseño u operaciones."
- Respuestas, título: "Qué tanto lo habían usado"
- Respuestas, nota: "Lo que respondieron los 201 inscritos sobre su experiencia con Grok Bot."
- Respuestas: "Todavía no lo habían usado 66% / Una o dos veces 24% / De vez en cuando 5% / Con frecuencia 4%"

#### Grok Bot for Business `/events/grok-bot-para-negocios`

- Meta title: "Grok Bot for Business: charlas de IA para negocios | Ai Labs"
- Meta description: "103 personas en una tarde de IA aplicada a negocios en San Salvador: seis charlas que inauguró la ministra de Economía, María Luisa Hayem."
- En la lista: "Grok Bot for Business. Diciembre de 2026, TECHLAB"
- H1: "Una tarde de IA aplicada a negocios"
- Lead: "Seis charlas sobre cómo usar IA en una empresa, inauguradas por la ministra de Economía, y tiempo para conocer a otros dueños de negocio."
- Cuándo: "Jueves 17 de diciembre de 2026, de 5:00 a 8:00 p. m."
- Dónde: "TECHLAB, Colonia Flor Blanca, San Salvador"
- Para quién: "Dueños de negocio, gerentes y emprendedores"
- Con: "SpaceXAI, MediConecto, Protolab, WUJU, SearchYou, Portal-X, Zero Day Labs, Gestock y Palma"
- Cifra: "diciembre: 103 personas, de 147 inscritos"
- Historia, título: "Cómo fue la tarde"
- Historia 1, título: "La inauguración"
- Historia 1, cuerpo: "María Luisa Hayem, ministra de Economía de El Salvador, abrió la tarde en TECHLAB."
- Historia 2, título: "Las charlas"
- Historia 2, cuerpo: "De Grok Bot y los anuncios en Meta a la visión por computadora para la industria."
- Historia 3, título: "El networking"
- Historia 3, cuerpo: "Hubo tiempo para conversar entre colegas y conocer gente nueva de la comunidad."
- Charlas, título: "Las seis charlas"
- Charla 1: "Grok Bot e IA para todos / Cómo usar Grok Bot para emprender, manejar un negocio y aprender. / Walter Morales / Ai Labs"
- Charla 2: "Del dato a la estrategia con IA en Meta Ads / Qué medir en una campaña y cómo leer los resultados. / Jorge Escalante / Protolab"
- Charla 3: "Visión por computadora para la Industria 5.0 / Cámaras que entienden lo que pasa frente a ellas. / Jefersson Vásquez / Zero Day Labs"
- Charla 4: "¿Cuánto cuesta crecer sin frenar tu negocio? / El precio de construir desde cero y de digitalizarse. / Miguel Pineda / Gestock"
- Charla 5: "Have a drink with your user / Hacer crecer un producto escuchando a quien lo usa. / Christopher Bautista / Palma"
- Charla 6: "De la IA al valor de tu empresa / Encontrar qué mejorar y convertirlo en una solución. / Gabriela Cándido / WUJU"
- Respuestas, título: "Qué querían resolver primero"
- Respuestas, nota: "Lo que marcaron 136 inscritos. Cada quien podía elegir varias opciones."
- Respuestas: "Lanzar un producto o servicio 53% / Tareas del equipo 38% / Atención a clientes 33% / Pedidos y ventas 31% / Reportes y números 21% / Inventario 11%"
- Cierre propio, título: "¿Ordenamos tu negocio?"
- Cierre propio, cuerpo: "En un diagnóstico gratis de 30 minutos vemos qué parte de tu trabajo conviene resolver primero."

#### Café Cursor `/events/cafe-cursor-san-salvador`

- Meta title: "Café Cursor San Salvador: cinco ediciones | Ai Labs"
- Meta description: "Café Cursor San Salvador: tardes para llegar con la laptop, avanzar en tu proyecto y ver cómo otras personas usan la IA. Cinco ediciones desde 2025."
- En la lista: "Café Cursor. Desde octubre de 2025, San Salvador"
- H1: "Café Cursor San Salvador"
- Lead: "Una tarde para llegar con la laptop, avanzar en lo tuyo y ver cómo otras personas usan la IA en sus proyectos, con café de por medio."
- Cuándo: "Cinco tardes, de octubre de 2025 a agosto de 2026"
- Dónde: "La Biblioteca Café, Coffice y MOTIVOS, San Salvador"
- Para quién: "Developers, diseñadores, estudiantes y curiosos"
- Cifra: "desde 2025: 5 ediciones, en tres lugares de San Salvador"
- Historia, título: "Cómo es una tarde"
- Historia 1, título: "Trabajar acompañado"
- Historia 1, cuerpo: "Cada quien avanza en su proyecto y hay gente con experiencia para destrabarlo."
- Historia 2, título: "Charlas cortas"
- Historia 2, cuerpo: "De rato en rato alguien muestra cómo usa Cursor o la IA en su trabajo de todos los días."
- Historia 3, título: "Abierto a todos"
- Historia 3, cuerpo: "No hace falta saber programar. También se vale pasar por un café y conocer gente."
- Ediciones, título: "Las cinco ediciones"
- Ediciones, nota: "En marzo de 2026 no llevamos registro de entrada, por eso va la cifra de inscritos."
- Edición 1: "22 de agosto de 2026 / MOTIVOS / 81 personas"
- Edición 2: "23 de marzo de 2026 / Coffice / 97 inscritos"
- Edición 3: "13 de diciembre de 2025 / La Biblioteca Café / 84 personas"
- Edición 4: "8 de noviembre de 2025 / La Biblioteca Café / 93 personas"
- Edición 5: "10 de octubre de 2025 / La Biblioteca Café / 76 personas"

## Comunidad `/community`

El hero del home con su propio copy. El grupo de WhatsApp es la acción
principal (`COMMUNITY_WHATSAPP_URL`), el canal de avisos va al lado
(`COMMUNITY_CHANNEL_URL`, channel.ailabs.sv) y "Mostrar QR" es un botón flotante
que abre solo el código de esta página, grande. No aparece en el header.

- Meta title: "Comunidad de IA en El Salvador | Ai Labs"
- Meta description: "Aprendé IA en El Salvador con nuestra comunidad: un grupo de WhatsApp gratis donde avisamos talleres y meetups antes de publicarlos en redes."
- Label: "Comunidad"
- H1: "Aprendé IA con la comunidad de Ai Labs"
- Lead: "Un grupo de WhatsApp para conversar y un canal donde avisamos los talleres y meetups antes de publicarlos en redes. Entrar es gratis."
- CTA: "Unirme a la comunidad"
- CTA 2: "Unirme al canal de avisos" → channel.ailabs.sv
- Link: "Ver eventos" → `/events`
- QR, botón: "Mostrar QR"
- QR, nombre accesible (no visible): "Escaneá para unirte"
- Nota: "Se abre WhatsApp. El grupo puede pedir aprobación."

## Agendar `/agendar`

- Meta title: "Agendá un diagnóstico de 30 minutos | Ai Labs"
- Meta description: "Elegí fecha y hora para un diagnóstico de 30 minutos con Ai Labs. Contanos qué proceso te quita tiempo y salís con una recomendación concreta."
- Label: "Agenda"
- H1: "Agendá un diagnóstico de 30 minutos"
- Lead: "Contanos qué proceso te quita tiempo. Salís de la sesión con una recomendación concreta, la contrates o no."
- Alternativa, título: "¿Preferís escribir?"
- Alternativa, CTA: "Escribinos por WhatsApp" `[opcional: solo si hay número de negocio]`
- Agenda propia sobre cal.com `walter-ailabs/diagnostico` (`BOOKING_CAL_LINK`), un solo evento para las tres ofertas: los horarios salen de la API pública de cal.com y la reserva vuelve a ella, que manda la invitación. No hay iframe ni se guarda nada en el sitio. Pregunta de tema "¿Sobre qué querés hablar?" con opciones Automatizar un proceso o construir software / Consultoría: saber por dónde empezar con IA / Capacitar a mi equipo / Todavía no sé (cal.com guarda el texto en español); `?tema=automatizacion|consultoria|capacitacion` desde cada página de servicio la deja elegida.
- Agenda, póster: el día elegido impreso en semitono entre el día de la semana y el mes ("Lunes", 21, "diciembre"), con "30 minutos" y "Google Meet" al pie; al elegir horario suma la hora.
- Agenda, calendario: "Semanas anteriores", "Semanas siguientes", "Horarios disponibles" (hasta que hay un día), "Mañana", "Tarde", "Noche", "Horarios en" y la zona horaria del visitante ("El Salvador (GMT-6)"), "No hay horarios en estas semanas. Probá con las siguientes."
- Agenda, estados: "Cargando horarios", "No pudimos cargar la agenda." con "Intentar de nuevo"
- Agenda, formulario: "Cambiar horario", título "Contanos tu proceso", "Tu nombre", "Tu correo", "Tu empresa", "Tu cargo" (Dueño o gerente general, Gerente o jefe de área, Parte del equipo, Otro), "Tu WhatsApp", "Si estás fuera de El Salvador, agregá el código de país.", "¿Sobre qué querés hablar?", "¿Qué proceso te quita tiempo?", "Dos líneas alcanzan."
- Agenda, envío: "Confirmar diagnóstico", "Reservando", "Te mandamos la invitación al correo con el enlace."; errores "Falta este dato.", "Elegí una opción.", "Revisá el correo.", "Ese horario ya no está disponible. Elegí otro." y "No pudimos reservar. Probá de nuevo en un momento."
- Agenda, confirmación: "Listo, te esperamos", "Te mandamos la invitación con el enlace de la videollamada a {correo}.", "Ver o cambiar la reserva"

## Testimonio `/testimonio`

Sin indexar y fuera del menú, del pie y del sitemap: se llega por el enlace que
manda Walter, casi siempre por WhatsApp. El formulario va a la izquierda y, desde
`lg`, un póster lila a la derecha muestra el testimonio mientras se escribe, bajo
una comilla en semitono; nunca un ejemplo inventado. En el teléfono el póster
llega con la confirmación. `?evento=<slug>` deja elegido ese evento y pone su
nombre y su foto en la vista previa del enlace. Se guarda en Neon como pendiente
y nada se publica solo.

- Meta title: "Contanos cómo te fue | Ai Labs"
- Meta title con `?evento=`: "{evento}: contanos cómo te fue | Ai Labs"
- Meta description: "Dejá tu testimonio de un evento, un taller o un proyecto con Ai Labs. Toma dos minutos y lo leemos antes de publicarlo en el sitio."
- H1: "Contanos cómo te fue"
- Lead: "Si estuviste en un evento, un taller o un proyecto con nosotros, tu experiencia ayuda a otra persona a decidirse. Toma dos minutos."
- Campo 1: "¿En cuál estuviste?", "Elegí una opción"; los siete eventos con página, "Otro evento o taller" y "Un proyecto o capacitación en mi empresa"
- Campo 2: "Tu experiencia", "Qué querías resolver, qué te llevaste y qué cambió después, con tus palabras."; debajo, la cuenta: "Entre 40 y 500 caracteres", "{n} de 40 como mínimo", "{n} de 500", "{n} de 500, recortalo un poco"
- Campo 3: "Nombre y apellido"
- Campo 4: "¿A qué te dedicás?", "Sale junto a tu nombre. Por ejemplo, gerente de ventas."
- Campo 5: "Correo", "No se publica. Lo usamos solo si hay que corregir algo con vos."
- Campo 6: "LinkedIn (opcional)", "Nos ayuda a confirmar quién escribe. No lo publicamos sin preguntarte."
- Permiso, casilla que nunca llega marcada y frase que se guarda con cada testimonio: "Soy mayor de edad y acepto que Ai Labs publique este texto, con mi nombre y a qué me dedico, en su sitio y sus redes. Puedo pedir que lo cambien o lo quiten cuando quiera."
- Botón: "Enviar testimonio", "Enviando"
- Errores, cada uno bajo su campo: "Decinos en cuál estuviste.", "Escribí al menos {mínimo} caracteres.", "Tiene que caber en {máximo} caracteres.", "Falta este dato.", "Revisá el correo.", "Pegá el enlace de tu perfil, como linkedin.com/in/tu-nombre, o dejalo vacío.", "Necesitamos tu permiso para publicarlo."
- No se envió: "No se pudo enviar. Lo que escribiste sigue aquí; probá de nuevo.", "Ahora mismo no podemos recibir testimonios. Guardá tu texto y probá más tarde.", "Hoy ya recibimos tres testimonios con este correo. Guardá tu texto y probá mañana.", "Nos están llegando muchos a la vez. Guardá tu texto y probá en una hora."
- Póster vacío: "Escribí y miralo aquí", "Tu nombre", "A qué te dedicás"
- Confirmación: "Gracias, {nombre}", "Ya lo recibimos. Lo leemos antes de publicarlo y, si hay que corregir algo, te escribimos a {correo}.", "Ver eventos" → `/events`

## Marca `/brand`

El hero del home con su propio copy y la descarga del kit (`/brand/ailabs-brand-kit.zip`, se rehace con `pnpm brand:kit`). Después, en este orden: logo, usos incorrectos, color, tipografía, semitono, fotografía, cómo escribimos y uso de la marca. No aparece en el header; el footer la enlaza. Sin contacto hasta que haya un correo de marca.

- Meta title: "Guía de marca y logo | Ai Labs"
- Meta description: "Descargá el logo de Ai Labs en SVG y conocé nuestros colores, tipografías y reglas para mostrar y escribir la marca bien."
- Label: "Marca"
- H1: "Guía de marca de Ai Labs"
- Lead: "El logo, los colores, las tipografías y cómo escribimos. Lo que necesitás para mostrar Ai Labs en una nota, una presentación o un evento."
- CTA: "Descargar el kit"
- Link: "Ver el logo"
- Nota: "Un ZIP con el logotipo, el símbolo y el ícono en SVG."

### Logo

- Cuerpo: "Usá siempre los archivos originales. El logotipo va por defecto; el símbolo solo, cuando el espacio es chico."
- Logotipo: "El símbolo y el nombre juntos. Es la versión que va por defecto."
- Símbolo: "Para el favicon, avatares y espacios chicos cerca del nombre."
- Ícono de app: "El símbolo sobre su placa. Para perfiles y apps."
- Controles: "Fondo claro", "Fondo oscuro", "Descargar SVG", "Copiar SVG", "SVG copiado", "No se pudo copiar"

### Cómo no usar el logo

- Cuerpo: "El logo funciona tal como viene. Estos son los cambios que más vemos y que lo rompen."
- "No lo estires ni lo aplastes"
- "No lo rotes"
- "No le cambies los colores"
- "No le agregues sombras"
- "No lo pongas sobre poco contraste"
- "No lo recortes"

### Color

- Cuerpo: "Violeta para acentuar, grafito y nieve para leer. Son los valores del sitio en su tema claro."
- Violeta `#614AFC`: "Botones, enlaces y acentos. No va de fondo en cada sección."
- Grafito `#16131F`: "Texto sobre fondos claros."
- Nieve `#F5F4F8`: "Papel del tema claro y texto sobre oscuro."
- Noche `#0F0D17`: "Bandas oscuras que no cambian con el tema."
- Lila `#D6CFFD`: "Papel suave bajo las fotos y en detalles."
- Hoja `#1E1E22`: "El pie de página, igual en los dos temas."
- Subtítulo: "Las tintas del logo"
- Cuerpo: "El logotipo y el símbolo llevan tintas propias, distintas de las del sitio. Usá el archivo tal como viene."
- Violeta del logo `#8B7BC7`: "El punto y «Ai», sobre cualquier fondo."
- Gris del logo `#303030`: "El resto, sobre fondo claro."
- Claro del logo `#EDEDED`: "El resto, sobre fondo oscuro."

### Tipografía

- Cuerpo: "Dos familias libres de Google Fonts: Plus Jakarta Sans para titulares y DM Sans para todo lo demás."
- Plus Jakarta Sans: "Titulares. Peso 600, interletra cerrada." Muestra: "Automatizamos el trabajo que se repite"
- DM Sans: "Texto, botones e interfaz. Pesos 400 y 600." Muestra: "Agendá un diagnóstico de 30 minutos y contanos cómo trabaja tu equipo hoy."
- Link: "Ver en Google Fonts"

### Semitono

- Cuerpo: "El punto es nuestra firma. Imprimimos el símbolo, los íconos y las marcas de los programas como trama de puntos."
- "Es un acento: un elemento por bloque, nunca un fondo para todo."
- "Las fotos quedan como fotos. Nunca las pasamos a puntos."
- "Se mueve cuando lo tocás. Solo el símbolo de apertura se mueve solo."

### Fotografía

- Cuerpo: "Fotos reales de Ai Labs, solo donde las personas son el punto: talleres, eventos y equipos trabajando."
- Usamos: "Fotos reales de nuestros talleres y eventos", "Personas trabajando con sus herramientas", "Luz natural y encuadres sin pose"
- Evitamos: "Robots, cerebros de neón o salas de servidores", "Degradados que dicen «IA» sin mostrar nada", "Fotos de stock con gente posando"

### Cómo escribimos

- Cuerpo: "En primera persona del plural y con voseo. Directo, concreto y sin promesas que no podemos mostrar."

| Escribimos | Evitamos |
| --- | --- |
| Ai Labs | AI Labs, AiLabs, Ailabs, AI-Labs |
| Somos, hacemos, agendá, contanos | «Ai Labs hace», usted, agende |
| Miembros de los programas de comunidad | Embajadores, partners oficiales |
| Alcance y cotización antes de empezar | Precios, «precio cerrado», plazos fijos |
| Más de 60 eventos de IA desde 2025 | Métricas sin confirmar, «líderes», «#1» |
| Una idea por oración, con punto | Rayas largas como conectores |

### Uso de la marca

- "Podés usar el logo para hablar de Ai Labs, de un evento nuestro o de un trabajo que hicimos juntos."
- "No lo uses para sugerir que te respaldamos o que somos socios si no lo somos."
- "No lo unas con otro logo en un solo signo ni lo pongas en productos a la venta."

## Legal

`/privacy` y `/terms` se reescriben aparte: sin cuentas, sin base de datos y
sin analíticas. El único dato que sale del sitio es la reserva en cal.com.
