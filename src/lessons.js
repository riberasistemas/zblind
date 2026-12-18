// Curso «Zcash desde cero», en español claro. Solo hechos estables del protocolo; nada de consejos de inversión.
// Cada lección cabe en una pantalla de móvil. Se navega con botones (anterior / siguiente / índice).

export const LESSONS = [
  {
    title: '1. ¿Qué es Zcash?',
    text: [
      'Zcash (ZEC) es <b>dinero digital</b>, como bitcoin: nadie lo controla, no depende de ningún banco ni gobierno y se envía por internet a cualquier persona del mundo.',
      '',
      'Nació en <b>2016</b> a partir de investigación universitaria y del propio código de Bitcoin. Por eso se parecen mucho:',
      '• Habrá como máximo <b>21 millones</b> de ZEC, igual que bitcoins.',
      '• Se crean ZEC nuevos con la minería, y cada unos 4 años la emisión se reduce a la mitad (el «halving»).',
      '',
      'La gran diferencia: con Zcash <b>puedes elegir que tus pagos sean privados</b>. Lo vemos en la siguiente lección.',
    ],
  },
  {
    title: '2. Bitcoin y Zcash: la diferencia',
    text: [
      'En <b>Bitcoin</b>, todo es público: cualquiera puede ver cuánto hay en una dirección y a quién envía dinero. Es como si tu cuenta del banco estuviera colgada en internet.',
      '',
      'En <b>Zcash</b> hay dos tipos de direcciones:',
      '• <b>Transparentes</b> (empiezan por <code>t</code>): funcionan como en Bitcoin, todo a la vista.',
      '• <b>Blindadas</b> (las unificadas empiezan por <code>u1</code>): ocultan <b>quién envía, quién recibe y cuánto</b>.',
      '',
      'Lo consigue con unas pruebas matemáticas llamadas <b>pruebas de conocimiento cero</b> (zk-SNARKs): la red comprueba que el pago es válido sin ver sus datos.',
    ],
  },
  {
    title: '3. Privacidad no es esconder nada malo',
    text: [
      'Cerrar un sobre antes de enviar una carta no es sospechoso: es normal. La privacidad financiera es lo mismo.',
      '',
      'Sin privacidad, quien vea tu dirección sabe cuánto tienes, cuánto cobras y en qué gastas: tu empresa, tu casero o un ladrón.',
      '',
      'Y si alguna vez lo necesitas, Zcash te deja <b>enseñar tus movimientos a quien tú elijas</b> (tu contador o la autoridad fiscal de tu país) con una <b>clave de visualización</b>, sin dar acceso a tu dinero.',
    ],
  },
  {
    title: '4. Tu cartera: tú guardas la llave',
    text: [
      'Para usar Zcash necesitas una <b>cartera</b> (una app). Las buenas son de <b>autocustodia</b>: el dinero es tuyo y nadie te lo puede congelar.',
      '',
      'Al crearla te da una <b>frase de recuperación</b> (normalmente 24 palabras). Es la llave de todo:',
      '• Apúntala en papel y guárdala en un sitio seguro.',
      '• <b>Nunca</b> se la des a nadie ni la escribas en una web: ningún soporte de verdad te la pedirá jamás.',
      '',
      'Elige una cartera que use <b>direcciones blindadas</b> por defecto (por ejemplo, Zodl, que antes se llamaba Zashi). La lista oficial está en <b>z.cash/ecosystem</b>. Descárgala siempre de la tienda oficial o de su web.',
    ],
  },
  {
    title: '5. Cómo conseguir ZEC',
    text: [
      'Lo habitual es comprar en un <b>exchange</b> (una plataforma de compraventa) y enviarlo a tu cartera. Zblind no recomienda ninguno: elige uno autorizado en tu país.',
      '',
      'Un detalle importante: algunos exchanges solo envían a direcciones <b>transparentes</b> (las que empiezan por <code>t</code>). No pasa nada: tu cartera te da una dirección transparente para recibir y luego <b>«blindas»</b> los fondos con un toque.',
      '',
      'Desde ese momento, tus ZEC están en privado.',
    ],
  },
  {
    title: '6. Enviar en privado',
    text: [
      'Un pago es totalmente privado cuando va <b>de una dirección blindada a otra blindada</b>. Así no se ve ni quién paga, ni quién cobra, ni cuánto.',
      '',
      'Además, puedes añadir un <b>mensaje cifrado</b> (un «memo») que solo lee quien recibe: un concepto, una factura o un «gracias».',
      '',
      'Consejos:',
      '• Pide siempre direcciones que empiecen por <code>u1</code>.',
      '• Evita mover dinero entre transparente y blindado una y otra vez: deja pistas.',
    ],
  },
  {
    title: '7. Cómo funciona la red',
    text: [
      'Zcash usa <b>minería</b>, como Bitcoin: ordenadores de todo el mundo validan los pagos y crean bloques, más o menos uno cada <b>25 segundos</b> (desde noviembre de 2026; antes eran 75).',
      '',
      'Una parte de lo que se emite se reserva para financiar el desarrollo y a la comunidad, por ejemplo mediante ayudas a proyectos independientes.',
      '',
      'Con «🌐 Red Zcash» puedes ver en directo cuántos ZEC existen y <b>qué parte está blindada</b>, con datos sacados de la propia red.',
    ],
  },
  {
    title: '8. Novedad 2026: Ironwood',
    text: [
      'El <b>28 de julio de 2026</b> Zcash activó <b>Ironwood</b>, un nuevo fondo blindado que sustituye a Orchard como sitio principal para los pagos privados.',
      '',
      '¿Por qué? Los propios desarrolladores encontraron un fallo en Orchard. Se corrigió y, para más garantías, se creó Ironwood: con él se puede comprobar que no existen más ZEC de los que debe haber.',
      '',
      'Qué tienes que hacer:',
      '• Si tienes ZEC en <b>Orchard</b>, <b>actualiza tu cartera</b> y pásalos a Ironwood. No es automático.',
      '• Tu dinero en Orchard no se ha perdido: puede salir siempre, pero conviene moverlo.',
      '',
      'Con «🌐 Red Zcash» ves cuántos ZEC hay ya en Ironwood.',
    ],
  },
  {
    title: '9. Riesgos y sentido común',
    text: [
      '• <b>El precio sube y baja mucho.</b> No metas dinero que necesites.',
      '• <b>Las estafas existen:</b> nadie regala ZEC, nadie te va a «doblar» tu dinero y ningún soporte te pide la frase de recuperación.',
      '• <b>Impuestos:</b> en muchos países hay que declarar las ganancias con criptomonedas. Consulta la normativa de tu país.',
      '• <b>Normas:</b> en la Unión Europea, el reglamento contra el blanqueo prevé que desde julio de 2027 los exchanges no ofrezcan criptomonedas de privacidad. Lo que tengas en tu propia cartera sigue siendo tuyo.',
      '',
      'Zblind te da información y formación, <b>nunca consejos de inversión</b>.',
    ],
  },
  {
    title: '10. Siguientes pasos',
    text: [
      '¡Ya sabes lo esencial de Zcash! 🎓',
      '',
      '• Pregúntame lo que quieras, como lo dirías: «¿qué es una clave de visualización?», «¿Zcash es legal?».',
      '• Mira el precio en tu moneda y ponte alertas.',
      '• Debajo tienes una guía rápida para usar Zcash en privado.',
      '• ¿Qué te ha parecido el curso? Cuéntamelo con el botón de abajo: lo lee una persona y nos ayuda mucho a mejorarlo.',
      '',
      '<b>Para seguir aprendiendo en español</b>, la comunidad Zcash en Español lleva años haciendo vídeos y artículos:',
      '• Blog: <a href="https://zcashesp.com/blog/">zcashesp.com</a>',
      '• Vídeos: <a href="https://www.youtube.com/@zcashesp">Zcash en Español</a> y <a href="https://www.youtube.com/@ZcastEsp">Zcast</a> en YouTube',
      '• Su canal de Telegram: @zcashesp',
      '',
      'Y en inglés, <b>zechub.wiki</b> y <b>z.cash</b>.',
    ],
  },
];

/** Lección extra: dólares digitales y compra entre particulares. Solo explica; no recomienda plataformas ni inversiones. */
export const LESSON_DOLARES = {
  title: '💵 Lección extra: dólares digitales y compra entre particulares',
  text: [
    'En muchos países de Latinoamérica la gente usa <b>dólares digitales</b> (USDT, USDC) para protegerse de la inflación. No son lo mismo que Zcash:',
    '',
    '• <b>Un dólar digital</b> lo emite una empresa y vale siempre cerca de un dólar. Esa empresa puede <b>congelar</b> fichas, y casi siempre se mueven por redes públicas donde cualquiera ve importes y direcciones.',
    '• <b>ZEC</b> no es un dólar: su precio <b>sube y baja</b>. A cambio, nadie puede congelarlo en tu cartera y, si está blindado, nadie ve cuánto tienes ni a quién pagas.',
    '',
    '<b>Si compras o vendes entre particulares (P2P)</b>',
    '1. <b>No sueltes nada hasta ver el dinero en tu cuenta.</b> Una captura de pantalla se falsifica en un minuto.',
    '2. <b>El nombre de quien paga tiene que ser el de tu contraparte.</b> Si paga un tercero, puede ser dinero robado y te bloquean la cuenta a ti.',
    '3. <b>No salgas de la plataforma</b> para «hablar por privado» ni pagar por otra vía.',
    '4. <b>Desconfía del precio demasiado bueno</b> y de las prisas.',
    '5. Tu frase de recuperación, <b>nunca</b>, la pida quien la pida.',
    '',
    '<b>Cambiar ZEC por dólares digitales sin abrir cuenta</b>',
    'Hay servicios de intercambio <b>sin custodia</b> (nadie guarda tu dinero), por ejemplo NEAR Intents, que llevan integrado algunas carteras de Zcash. Antes de confirmar:',
    '• La parte de ZEC suele ir por una dirección <b>transparente</b> (<code>t1</code>): esa operación se ve en la cadena.',
    '• Mira cuánto recibes al final, con la comisión incluida.',
    '• Revisa la dirección de destino y la de devolución por si algo falla.',
    '',
    '¿Te pagan en ZEC? Con «📥 Cobrar en ZEC» te hago un código QR para cobrar directo en tu cartera.',
    '',
    'Zblind no recomienda plataformas ni te dice qué comprar. Mira también lo que dice la ley de tu país.',
    '',
    '¿Te han pasado un enlace o una cuenta? Pulsa «🔎 ¿Es esto una copia?» y pégamelo.',
  ],
};

/** Lección extra: Zcash y los ordenadores cuánticos. Fuente: «La transición de Zcash hacia la seguridad postcuántica»
 *  (ZODL, traducido por Zcash en Español en free2z.cash, 8/12/2026) y «Presentando Epoch» (Shielded Labs, misma fecha).
 *  Solo lo que dicen las fuentes: sin fechas de activación, que aún no están cerradas. */
export const QUANTUM_URL = 'https://free2z.cash/zcashesp/la-transicion-de-zcash-hacia-la-seguridad-postcuantica';
export const LESSON_CUANTICA = {
  title: '⚛️ Lección extra: Zcash y los ordenadores cuánticos',
  text: [
    'Si algún día los <b>ordenadores (computadoras) cuánticos</b> son lo bastante potentes, podrían romper parte de la criptografía que hoy protege internet, los bancos y también las criptomonedas. Por eso en todo el mundo se trabaja en criptografía <b>postcuántica</b>, y Zcash ha acelerado su plan.',
    '',
    '<b>Zcash no parte de cero</b>',
    '• <b>Ironwood</b> (activo desde julio de 2026) incluye la «recuperabilidad cuántica»: está pensado para que los fondos se puedan recuperar en un futuro sistema postcuántico.',
    '• Las direcciones blindadas no se ven en la cadena. Eso añade una capa extra de privacidad, también frente a ciertos avances como los ordenadores cuánticos, mientras el atacante no conozca tu dirección blindada.',
    '',
    '<b>El plan, por pasos</b> (las fechas aún no están cerradas)',
    '1. Firmas postcuánticas para los pagos transparentes y retirada gradual de los sistemas blindados antiguos.',
    '2. Cifrado postcuántico dentro del sistema blindado actual, para las transacciones blindadas nuevas.',
    '3. Un fondo blindado nuevo que proteja a la vez la seguridad y la privacidad de los fondos frente a ordenadores cuánticos. Shielded Labs ha presentado <b>Epoch</b>, una investigación en esa línea.',
    'Trabajan en ello la Zcash Foundation, Shielded Labs, Valar Group, Project Tachyon y ZODL.',
    '',
    '<b>Qué tienes que hacer hoy</b>',
    '• No hay motivo de alarma: no se conoce ningún ataque activo contra Zcash relacionado con esto.',
    '• Usa direcciones blindadas y comparte la tuya solo con quien necesite enviarte ZEC.',
    '• Si tienes ZEC en Orchard, pásalos a Ironwood.',
    '• Mantén tu cartera al día y sigue sus avisos oficiales: ZODL ya ha anunciado que guiará a los usuarios de Zodl Wallet cuando lleguen los cambios.',
    '',
    `Más en el blog de Zcash en Español: <a href="${QUANTUM_URL}">la transición de Zcash hacia la seguridad postcuántica</a>.`,
  ],
};

export const PRIVACY_GUIDE = [
  '🛡️ <b>Guía rápida de privacidad con Zcash</b>',
  '',
  '1️⃣ Usa una cartera con <b>direcciones blindadas</b> por defecto.',
  '2️⃣ Comparte direcciones que empiecen por <code>u1</code> (unificadas), no por <code>t</code>.',
  '3️⃣ Si recibes de un exchange en una dirección <code>t</code>, <b>blíndalo</b> en cuanto llegue.',
  '4️⃣ Paga de blindada a blindada: así no se ve quién, a quién ni cuánto.',
  '5️⃣ No muevas siempre la misma cantidad justo después de recibirla: deja pasar tiempo y cambia los importes.',
  '6️⃣ Tu frase de recuperación, en papel y solo para ti.',
  '7️⃣ ¿Tienes ZEC en Orchard? <b>Actualiza tu cartera y pásalos a Ironwood</b>, el fondo blindado nuevo (desde julio de 2026).',
  '8️⃣ ¿Necesitas justificar tus movimientos? Usa una <b>clave de visualización</b>: enseña sin dar acceso a tu dinero.',
  '',
  '<i>La privacidad es un derecho. Úsala con responsabilidad y cumpliendo la ley de tu país.</i>',
];

/** Datos de partida para la IA: así responde con hechos y no se inventa nada. */
export const FACTS = `Zcash (ZEC): criptomoneda lanzada en octubre de 2016, basada en el código de Bitcoin. Máximo 21 millones de ZEC. Prueba de trabajo (algoritmo Equihash), bloques cada unos 25 segundos desde la mejora NU7 (6 de noviembre de 2026; antes eran 75). Halving aproximadamente cada 4 años (2020 y 2024).
Direcciones transparentes (empiezan por t, públicas como en Bitcoin) y blindadas (Sapling empiezan por zs; unificadas por u1). Las transacciones blindadas ocultan remitente, destinatario e importe con pruebas de conocimiento cero (zk-SNARKs; Halo 2 en Orchard, sin configuración de confianza).
Memo cifrado de hasta 512 bytes en pagos blindados. Claves de visualización (viewing keys) para enseñar movimientos a terceros sin dar acceso a los fondos.
Carteras de autocustodia con soporte blindado: lista oficial en z.cash/ecosystem (por ejemplo Zodl, antes llamada Zashi, web zodl.com; Zingo!, Edge, Unstoppable, Vizor, Keystone). Estafas habituales: falsos soportes que escriben por privado, webs y apps que imitan carteras, «airdrops» y promesas de devolver el doble; nadie legítimo pide la frase de recuperación. En español, la comunidad Zcash en Español publica artículos en zcashesp.com, vídeos en YouTube (Zcash en Español y Zcast) y tiene el canal de Telegram @zcashesp y el grupo @zcashespchat. Zblind tiene un botón «🔎 ¿Es esto una copia?» para comprobar enlaces, cuentas y mensajes. Frase de recuperación: nunca compartirla.
Ironwood (NU6.3): nuevo fondo blindado activado el 28 de julio de 2026 (bloque 3.428.143) tras encontrarse en mayo de 2026 un fallo en el circuito de Orchard; reutiliza las acciones de Orchard y Halo 2 con su propio árbol y contabilidad, y permite verificar mejor el total de ZEC. Orchard queda restringido: los fondos pueden salir (turnstile) y se recomienda migrarlos a Ironwood con una cartera actualizada; la migración no es automática.
Dólares digitales (stablecoins como USDT o USDC): los emite una empresa, valen cerca de un dólar, la emisora puede congelar fichas y suelen moverse por redes públicas; ZEC no es estable (su precio varía) y nadie puede congelarlo en una cartera propia. Compra entre particulares (P2P): no liberar nada hasta ver el dinero en la cuenta (las capturas se falsifican), el pagador debe ser la contraparte (pagos de terceros pueden ser dinero robado), no salir de la plataforma, desconfiar de precios demasiado buenos y de las prisas. Zblind tiene una lección extra sobre esto (/dolares).\nParte de la emisión financia el desarrollo y ayudas a la comunidad (Zcash Community Grants).
Ordenadores cuánticos (fuente: ZODL y Shielded Labs, diciembre de 2026): Zcash acelera su hoja de ruta postcuántica. Ironwood incluye «recuperabilidad cuántica» para poder pasar los fondos a un protocolo postcuántico futuro. Las direcciones blindadas no son visibles en la cadena, lo que protege la privacidad frente a ordenadores cuánticos mientras el atacante no conozca la dirección. Plan por pasos, sin fechas cerradas: firmas postcuánticas para transacciones transparentes y retirada de los pools blindados antiguos; cifrado postcuántico en el protocolo blindado actual; un pool blindado postcuántico nuevo (Shielded Labs investiga uno en el proyecto Epoch). Participan Zcash Foundation, Shielded Labs, Valar Group, Project Tachyon y ZODL. No se conoce ninguna explotación activa. Zblind tiene una lección extra (/cuantica).
UE: el reglamento contra el blanqueo (AMLR) prevé que desde julio de 2027 los proveedores de criptoactivos no gestionen criptomonedas con anonimato reforzado; la tenencia en carteras propias no se prohíbe.`;
