// Lo único que cambia entre el bot y la web: las frases que solo tienen sentido dentro de un chat.
// El curso vive en src/lessons.js. Si allí cambia una de estas frases, la construcción falla y avisa: así no se queda nada viejo.
// {{raiz}} se sustituye por la ruta relativa a la portada.

const BOT = '<a href="https://t.me/ZblindBot">@ZblindBot</a>';
const COPIA = '<a href="{{raiz}}comprobar/">comprobador de copias</a>';

export const CAMBIOS = [
  ['Con «🌐 Red Zcash» puedes ver en directo cuántos ZEC existen', `En nuestro bot de Telegram, ${BOT}, puedes ver en directo cuántos ZEC existen`],
  ['Con «🌐 Red Zcash» ves cuántos ZEC hay ya en Ironwood.', `En ${BOT} ves cuántos ZEC hay ya en Ironwood.`],
  ['• Pregúntame lo que quieras, como lo dirías: «¿qué es una clave de visualización?», «¿Zcash es legal?».',
    `• ¿Te ha quedado una duda? Pregúntala en <a href="https://t.me/zcashespchat">el grupo de Zcash en Español</a> o al bot ${BOT}.`],
  ['• Mira el precio en tu moneda y ponte alertas.', '• Mira <a href="{{raiz}}precio/">el precio en tu moneda</a>.'],
  ['• Debajo tienes una guía rápida para usar Zcash en privado.', '• Lee la <a href="{{raiz}}curso/guia-de-privacidad/">guía rápida para usar Zcash en privado</a>.'],
  ['• ¿Qué te ha parecido el curso? Cuéntamelo con el botón de abajo: lo lee una persona y nos ayuda mucho a mejorarlo.',
    '• ¿Algo no se entiende? <a href="https://github.com/riberasistemas/zblind/issues">Cuéntanoslo en GitHub</a> y lo mejoramos.'],
  ['• Su canal de Telegram: @zcashesp', '• Su canal de Telegram: <a href="https://t.me/zcashesp">@zcashesp</a>'],
  ['¿Te pagan en ZEC? Con «📥 Cobrar en ZEC» te hago un código QR para cobrar directo en tu cartera.',
    '¿Te pagan en ZEC? En <a href="{{raiz}}cobrar/">Cobrar en ZEC</a> puedes hacer un código QR para cobrar directo en tu cartera.'],
  ['¿Te han pasado un enlace o una cuenta? Pulsa «🔎 ¿Es esto una copia?» y pégamelo.', `¿Te han pasado un enlace o una cuenta? Pégalo en el ${COPIA}.`],
  ['Si te llega algo así, pégamelo en «🔎 ¿Es esto una copia?».', `Si te llega algo así, pégalo en el ${COPIA}.`],
  ['<b>Cómo saber que hablas con Zblind:</b> el de verdad es @ZblindBot, solo te manda lo que tú activas y su código es público en GitHub.',
    `<b>Cómo saber que hablas con Zblind:</b> en Telegram, el de verdad es ${BOT}. Solo te manda lo que tú activas y su código es público en GitHub.`],
  ['¿Tienes dudas con algo? Pulsa «🔎 ¿Es esto una copia?» y pégamelo.', `¿Tienes dudas con algo? Pégalo en el ${COPIA}.`],
];

/** Frases de chat que no pueden aparecer en la web. */
export const DE_CHAT = /preg[uú]ntame|p[eé]gamelo|cu[eé]ntamelo|bot[oó]n de abajo|pulsa «|con «|\/nodos|\/aprende/i;

/** El comprobador contesta con las mismas reglas que el bot; aquí solo se quita lo que habla del chat. */
export const limpiaAviso = (linea) => linea
  .replace(' (/nodos)', '')
  .replace('soy yo, @ZblindBot, y mi web es zblind.riberasistemas.com. Solo te mando lo que tú activas (alertas y resumen) y nunca te pido tu frase ni dinero.',
    'somos nosotros. Esta web es zblind.riberasistemas.com. En Telegram, el de verdad es @ZblindBot, y nunca pide tu frase ni dinero.');
