// Todo lo que dice Zblind. Claro, cercano y sin prometer nada: informa y enseña, no aconseja.

import { currentLocale } from './region.js';
import { LESSONS, PRIVACY_GUIDE, SAPLING_PAUSA } from './lessons.js';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const DISCLAIMER = 'Información y formación, no consejo de inversión.';

export function fmt(n, decimals) {
  if (n == null || !Number.isFinite(n)) return '—';
  return n.toLocaleString(currentLocale(), { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: 'always' });
}
const dec = (v) => (Math.abs(v) >= 1000 ? 0 : Math.abs(v) >= 1 ? 2 : 6);
export const money = (v, country) => `${fmt(v, dec(v))} ${country.currencyName}`;
export const pct = (x) => (x == null ? '—' : `${x >= 0 ? '+' : ''}${fmt(x * 100, 2)} %`);

// Teclado fijo
export const BUTTONS = {
  '💰 Precio': 'price',
  '📊 Gráfico': 'chart',
  '🎓 Aprende Zcash': 'learn',
  '🛡️ Privacidad': 'privacy',
  '🔔 Mis alertas': 'alerts',
  '🌐 Red Zcash': 'network',
  '⚙️ Ajustes': 'settings',
  '📖 Cómo funciona': 'help',
  '💬 Tu opinión': 'feedback',
  '🔎 ¿Es esto una copia?': 'copia',
  '📥 Cobrar en ZEC': 'cobrar',
  '🛡️ Red Zcash': 'network',
  '🛰️ Nodos': 'nodes',
  '💬 Comunidad': 'community',
  '💛 Donar': 'donate',
};
export const KEYBOARD = {
  reply_markup: {
    keyboard: [['💰 Precio', '🎓 Aprende Zcash'], ['🛡️ Red Zcash', '🛰️ Nodos'], ['📥 Cobrar en ZEC', '🔎 ¿Es esto una copia?'], ['💬 Comunidad', '💛 Donar']].map((r) => r.map((text) => ({ text }))),
    resize_keyboard: true,
    is_persistent: true,
  },
};

/** Tarjeta de precio: tu moneda, dólares, cambio 24 h y comparación con bitcoin. */
export function priceCard({ asset, rates, chg, country, maya, btcRatio }) {
  const local = rates[country.currency];
  const lines = [`<b>${asset.name} (${asset.id})</b>`, ''];
  lines.push(`💰 <b>${money(local, country)}</b>`);
  if (country.currency !== 'USD') lines.push(`💵 ${fmt(rates.USD, dec(rates.USD))} dólares`);
  if (country.also && rates[country.also]) lines.push(`≈ ${fmt(rates[country.also], 0)} ${country.also === 'VES' ? 'bolívares (tasa oficial del BCV)' : country.also}`);
  if (chg != null) lines.push(`${chg >= 0 ? '📈' : '📉'} ${pct(chg)} en 24 h`);
  if (asset.id === 'ZEC' && btcRatio) lines.push(`₿ 1 ZEC = ${fmt(btcRatio, 6)} BTC`);
  if (asset.id === 'ZEC' && maya) lines.push(`⛓️ En Maya Protocol (descentralizado): ${fmt(maya.usd, 2)} dólares`);
  lines.push('', `<i>Fuentes: Coinbase${asset.id === 'ZEC' && maya ? ' y Maya Protocol' : ''}. ${DISCLAIMER}</i>`);
  return lines.join('\n');
}

/** Nodos públicos de carteras ligeras. Lista fija, comprobada a mano: hosh.zec.rocks (el monitor que usábamos) dejó de actualizarse.
 *  Para revisarla: pedir GetLightdInfo a cada uno y comprobar que su bloque coincide con el de la red. */
export const NODES_CHECKED = '22/12/2026';
export const NODES = [
  ['zec.rocks:443', 'Zec.rocks'], ['na.zec.rocks:443', 'Zec.rocks, Norteamérica'], ['eu.zec.rocks:443', 'Zec.rocks, Europa'], ['sa.zec.rocks:443', 'Zec.rocks, Sudamérica'],
  ['zec-node.cakewallet.com:443', 'Cake Wallet'], ['lwd.zcashexplorer.app:9067', 'Zcash Explorer'],
  ['us.zec.stardust.rest:443', 'Stardust, EE. UU.'], ['eu.zec.stardust.rest:443', 'Stardust, Europa'],
  ['lightwalletd.mainnet.cipherscan.app:443', 'CipherScan'], ['lwd.z0n.jp:443', 'z0n, Japón'],
];

export function nodesCard() {
  return ['🛰️ <b>Nodos públicos de Zcash</b>', '',
    'Son los servidores a los que se conectan las carteras ligeras. Si el tuyo va lento o falla, puedes cambiarlo en los ajustes de tu cartera (algunas carteras de la lista oficial, como Zingo!, lo permiten).', '',
    `🛰️ <b>10 nodos públicos que funcionan</b> (comprobados el ${NODES_CHECKED}, al día con la red):`,
    ...NODES.map(([host, who], i) => `${i + 1}. <code>${esc(host)}</code> · ${esc(who)}`),
    '', '<i>Mantén el dedo encima de uno para copiarlo. Un nodo puede ver tu IP, nunca tu dinero.</i>'].join('\n');
}

export function networkCard(n, ts, tz) {
  const pools = n.pools;
  const order = Object.keys(pools).sort((a, b) => pools[b] - pools[a]);
  const name = (id) => ({ transparent: 'Transparente', sapling: 'Blindado Sapling (cerrado a fondos nuevos desde NU8: pásalo a Ironwood)', orchard: 'Blindado Orchard (antiguo: pásalo a Ironwood)', ironwood: 'Blindado Ironwood (el nuevo, desde julio de 2026)', sprout: 'Blindado Sprout (antiguo)', lockbox: 'Reserva para financiar el desarrollo' }[id] || `Blindado ${id[0].toUpperCase()}${id.slice(1)}`);
  const lines = [
    '🌐 <b>La red Zcash ahora</b>',
    '',
    `🧱 Bloque número <b>${fmt(n.height, 0)}</b>`,
    `🪙 ZEC en circulación: <b>${fmt(n.supply, 0)}</b> de 21.000.000`,
    `🛡️ <b>${fmt(n.shieldedPct * 100, 1)} %</b> de los ZEC están blindados (privados)`,
    '',
    ...order.map((id) => `• ${name(id)}: ${fmt(pools[id], 0)} ZEC`),
    '',
    `<i>Datos de la propia red (explorador de Nighthawk, código abierto). Actualizado: ${new Intl.DateTimeFormat('es-ES', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(ts)}.</i>`,
  ];
  return lines.join('\n');
}

export function lesson(i) {
  const l = LESSONS[i];
  return `🎓 <b>${l.title}</b>  <i>(${i + 1}/${LESSONS.length})</i>\n\n${l.text.join('\n')}`;
}
export function lessonButtons(i, canDonate = false, askCountry = false) {
  const row = [];
  if (i > 0) row.push({ text: '⬅️ Anterior', callback_data: `l:${i - 1}` });
  if (i < LESSONS.length - 1) row.push({ text: 'Siguiente ➡️', callback_data: `l:${i + 1}` });
  // En la última: guía de privacidad y pedir opinión, que es lo que más nos ayuda a mejorar
  const end = i === LESSONS.length - 1
    ? [...(canDonate ? [[{ text: '💛 Apoya a Zblind con ZEC', callback_data: 'x:donar' }]] : []), [{ text: '🛡️ Guía de privacidad', callback_data: 'x:privacy' }], [{ text: '🎥 Sigue con vídeos y artículos de la comunidad', callback_data: 'x:comunidad' }], [{ text: '💬 ¿Qué te ha parecido? Cuéntamelo', callback_data: 'set:feedback' }]]
    : i === 4 ? [[{ text: '💵 Dólares digitales y compra entre particulares', callback_data: 'dd:0' }]]
    : i === 7 ? [[{ text: '⚛️ ¿Y los ordenadores cuánticos?', callback_data: 'qc:0' }]] : [];
  return { reply_markup: { inline_keyboard: [row, ...(askCountry ? [[{ text: '☀️ Elige tu país y recibe un resumen cada mañana', callback_data: 'set:country' }]] : []), ...end, [{ text: '❓ Tengo una duda', callback_data: 'x:duda' }, { text: '📚 Índice del curso', callback_data: 'l:idx' }]].filter((r) => r.length) } };
}
/** Contenido de la comunidad hispana de Zcash (Zcash en Español), para seguir aprendiendo fuera del bot. */
export const community = () => ({
  text: ['🎥 <b>Sigue aprendiendo con la comunidad</b>', '',
    'Zcash en Español lleva años creando contenido en nuestro idioma: artículos, vídeos, un pódcast y un grupo donde preguntar.', '',
    '📝 Blog con artículos y guías', '▶️ Canal de YouTube con vídeos y directos', '🎙️ Zcast, su pódcast', '💬 Grupo de Telegram para hablar con la comunidad', '',
    '<i>Son de la comunidad, no míos: Zblind solo te lleva hasta ellos.</i>'].join('\n'),
  extra: { reply_markup: { inline_keyboard: [
    [{ text: '📝 Blog', url: 'https://zcashesp.com/blog/' }, { text: '▶️ YouTube', url: 'https://www.youtube.com/@zcashesp' }],
    [{ text: '🎙️ Zcast', url: 'https://zcashesp.com/zcast/' }, { text: '💬 Grupo de Telegram', url: 'https://t.me/zcashespchat' }],
  ] } },
});

// Enlace para pasar el curso: ?start=amigo cuenta en /stats cuánta gente llega por recomendación
export const INVITE_URL = 'https://t.me/ZblindBot?start=amigo';
const INVITE_TEXT = 'Estoy aprendiendo Zcash con Zblind, un bot de Telegram gratis y en español: 10 lecciones de un minuto y un comprobador de copias falsas.';
export const inviteButton = () => ({ reply_markup: { inline_keyboard: [[{ text: '📤 Pásale el curso a un amigo', url: `https://t.me/share/url?url=${encodeURIComponent(INVITE_URL)}&text=${encodeURIComponent(INVITE_TEXT)}` }]] } });

/** Diploma al acabar el curso por primera vez. */
export function diploma(name, ts, tz) {
  const date = new Intl.DateTimeFormat('es-ES', { timeZone: tz, day: 'numeric', month: 'long', year: 'numeric' }).format(ts);
  return ['🏅 <b>Diploma Zblind</b>', '',
    `${name ? `<b>${esc(name)}</b> ha` : 'Has'} completado el curso <b>«Zcash desde cero»</b>: qué es Zcash, privacidad, carteras, pagos blindados, Ironwood y cómo evitar estafas.`, '',
    `📅 ${date}`, '',
    '¿Conoces a alguien a quien le vendría bien? Pásale el curso: es gratis y se lee en diez minutos.'].join('\n');
}

export const lessonIndex = () => ({
  text: '📚 <b>Curso «Zcash desde cero»</b>\n\nToca una lección. Más abajo tienes la guía de privacidad y los datos de la red.',
  extra: { reply_markup: { inline_keyboard: [...LESSONS.map((l, i) => [{ text: l.title, callback_data: `l:${i}` }]), [{ text: '🕵️ Extra: cómo detectar copias falsas', callback_data: 'cf:0' }], [{ text: '💵 Extra: dólares digitales y compra entre particulares', callback_data: 'dd:0' }], [{ text: '⚛️ Extra: Zcash y los ordenadores cuánticos', callback_data: 'qc:0' }], [{ text: '🎥 Vídeos y artículos de la comunidad', callback_data: 'x:comunidad' }], [{ text: '🛡️ Guía de privacidad', callback_data: 'x:privacy' }, { text: '🌐 Red Zcash', callback_data: 'x:network' }]] } },
});
export const privacy = () => PRIVACY_GUIDE.join('\n');

export function daily({ country, rates, chg, network, tip }) {
  const out = ['☀️ <b>Zcash hoy</b>', ''];
  if (rates) out.push(`💰 1 ZEC = <b>${money(rates[country.currency], country)}</b> (${pct(chg)} en 24 h)`);
  if (network) out.push(`🛡️ ${fmt(network.shieldedPct * 100, 1)} % de los ZEC están blindados`);
  if (tip) out.push('', `💡 ${tip}`);
  out.push('', `<i>${DISCLAIMER} Lo apagas en ⚙️ Ajustes.</i>`);
  return out.join('\n');
}

/** Lo que sigue en el curso, para el resumen de la mañana. Vacío si ya lo acabó. */
export const nextLesson = (seen) => (seen < LESSONS.length ? `\n\n🎓 Te toca: <b>${LESSONS[seen].title}</b> → /aprende` : '');

export const TIPS = [
  'Comparte direcciones que empiecen por <code>u1</code>: son blindadas y unificadas.',
  'Tu frase de recuperación, en papel. Nadie de soporte te la pedirá jamás.',
  'Un pago de blindada a blindada no deja ver quién paga, quién cobra ni cuánto.',
  'Con una clave de visualización enseñas tus movimientos sin dar acceso a tu dinero.',
  'Si recibes ZEC de un exchange en una dirección <code>t</code>, blíndalos en cuanto lleguen.',
  'Nadie regala criptomonedas. Si te prometen duplicar tu dinero, es una estafa.',
  'Zcash, como Bitcoin, tendrá como máximo 21 millones de monedas.',
  '¿Tienes ZEC en Orchard o en Sapling? Actualiza tu cartera y pásalos a Ironwood, el nuevo fondo blindado. Sobre Sapling: ' + SAPLING_PAUSA[0].toLowerCase() + SAPLING_PAUSA.slice(1),
  'Si alguien te pide enviar tus ZEC a «una dirección segura frente a los ordenadores cuánticos», es un timo. La protección de NU8 se hace desde tu cartera, a una dirección tuya.',
  'Los memos cifrados de Zcash te dejan añadir un mensaje que solo lee quien recibe.',
  'Descarga las carteras siempre de la tienda oficial o de su web: hay copias falsas.',
  '¿Dudas? Pregúntamelo como lo dirías: «¿qué es una dirección blindada?».',
];

export function settings({ country, daily, alerts }) {
  return [
    '⚙️ <b>Tus ajustes de Zblind</b>',
    '',
    `🌎 País: ${esc(country.label)}`,
    `💱 Precios en: ${esc(country.currencyName)}`,
    `☀️ Resumen de la mañana (${'09:00'} de tu hora): ${daily ? 'encendido' : 'apagado'}`,
    `🔔 Alertas activas: ${alerts}`,
    '',
    'Todo es tuyo: cámbialo cuando quieras. Zblind es gratis, sin Premium.',
  ].join('\n');
}

export const T = {
  instructions: (cfg) => [
    '📖 <b>Cómo funciona Zblind</b>',
    '',
    'Te enseño <b>Zcash desde cero</b>, gratis y en español. Usa los botones de abajo o escríbeme como hablas.',
    '',
    '🎓 <b>Aprende Zcash</b>: 10 lecciones de un minuto.',
    '💰 <b>Precio</b> en tu moneda y 🔔 <b>alertas</b> cuando llegue a tu cifra.',
    '🔎 <b>¿Es esto una copia?</b>: te digo si un enlace o un mensaje huele a estafa.',
    '📥 <b>Cobrar en ZEC</b> con un código QR, directo a tu cartera.',
    '❓ <b>Pregúntame</b> lo que quieras, por ejemplo «¿qué es una cartera?».',
    '',
    '☀️ Si eliges tu país en ⚙️ Ajustes, cada mañana te mando un resumen (se apaga ahí mismo). El resto, en el botón ☰ <b>Menú</b>.',
    '',
    '🛡️ Soy @ZblindBot. Solo te mando lo que tú activas (alertas y resumen) y nunca te pido tu frase de recuperación ni dinero.',
    `<i>Gratis y de código abierto. ${DISCLAIMER}</i>`,
  ].join('\n'),
  friendHello: '👋 ¡Hola! Alguien te ha pasado Zblind. Empezamos por la primera lección: se lee en un minuto.',
  invite: '📤 <b>Pásale el curso a un amigo</b>\n\nToca el botón, elige a quién y le llega el enlace con una frase. Es gratis, sin anuncios y se lee en diez minutos.',
  podcastHello: '🎙️ ¡Hola! Te doy la bienvenida desde el pódcast de Zcash en Español. Empezamos por la primera lección: se lee en un minuto.',
  firstSteps: '👉 <b>¿Por dónde empiezo?</b>\n\nSi Zcash te suena a chino, empieza por la primera lección: se lee en un minuto.',
  askDoubt: '❓ Escríbeme tu duda tal como te salga, por ejemplo «¿y si pierdo el teléfono?» o «¿qué es blindar?», y te la explico. Si una lección no se entiende, escribe «no lo entiendo» y te la cuento más fácil.',
  hello: (name) => `¡Hola${name ? `, ${esc(name)}` : ''}! 👋 ¿En qué te ayudo?`,
  askZone: '¿Desde qué país me lees? Así te doy el precio en tu moneda y el resumen a tu hora.',
  zoneSet: (c) => `Hecho: ${c.label}. Precios en ${c.currencyName} y resumen a tu hora. Lo cambias en ⚙️ Ajustes.`,
  noData: 'Ahora mismo no puedo consultar el precio. Prueba en un minuto.',
  noCurrency: (name) => `No tengo el precio en ${name}. Te lo doy en tu moneda, en dólares y en euros.`,
  noNetwork: 'Ahora mismo no puedo consultar la red Zcash. Prueba en un rato.',
  noNodes: 'Ahora mismo no puedo consultar los nodos de la comunidad. Prueba en un rato o míralos en hosh.zec.rocks.',
  alertUsage: (c, ex) => `Escríbeme el precio en ${c.currencyName}, por ejemplo: «avísame si zcash baja de ${ex.down}» o «avísame si zcash pasa de ${ex.up}».`,
  alertSet: (id, asset, op, p, c) => `🔔 Hecho (alerta #${id}): te aviso cuando ${asset.name} ${op === '>' ? 'pase de' : 'baje de'} ${money(p, c)}.`,
  alertAlready: (asset, op, p, c) => `${asset.name} ya está ${op === '>' ? 'por encima' : 'por debajo'} de ${money(p, c)}. ¿Quieres poner otro precio?`,
  alertTooMany: (n) => `Tienes ${n} alertas, el máximo. Borra alguna en «🔔 Mis alertas».`,
  donateAsk: '\n\n💛 ¿Te ha servido el aviso? Zblind es gratis y sin anuncios: con lo que quieras en ZEC lo mantienes vivo → /donar',
  alertHit: (al, asset, now, c) => `🔔 <b>${asset.name} ${al.op === '>' ? 'ha pasado de' : 'ha bajado de'} ${money(al.price, c)}</b>\nAhora: ${money(now, c)}.\n\n<i>${DISCLAIMER}</i>`,
  noAlerts: 'No tienes ninguna alerta. Una alerta es un aviso que te mando cuando el precio llega a la cifra que elijas.',
  alertDeleted: (id) => `Alerta #${id} borrada.`,
  alertNotFound: 'No encuentro esa alerta.',
  limitAI: (n) => `Hoy ya me has hecho ${n} preguntas, el máximo diario (la IA gratuita tiene un cupo). Mañana, más. Mientras, tienes el curso en «🎓 Aprende Zcash».`,
  limitAITotal: 'Por hoy se ha agotado el cupo gratuito de preguntas de Zblind. Mañana vuelve. Mientras, tienes el curso en «🎓 Aprende Zcash» y al grupo de la comunidad en «💬 Comunidad».',
  secret: (gone) => `🚨 <b>Eso parece una frase de recuperación o una clave privada.</b>\n\n${gone ? 'He borrado tu mensaje de este chat.' : 'Borra ese mensaje ahora mismo (mantén el dedo encima → Eliminar).'} No la he guardado ni se la he pasado a nadie, tampoco a la IA.\n\nQuien la tenga puede vaciar tu cartera. Si es de una cartera con dinero, lo más prudente es crear otra nueva y pasar allí tus fondos. No la escribas en ningún chat ni en ninguna web.`,
  aiFail: 'Ahora no puedo responder a eso. Mira el curso en «🎓 Aprende Zcash» o la wiki de la comunidad: zechub.wiki',
  smalltalk: '👍 Aquí estoy si tienes cualquier duda sobre Zcash.',
  chartCaption: (a) => `${esc(a.name)} · últimas 72 horas (dólares)\n<i>Fuente: Coinbase. ${DISCLAIMER}</i>`,
  chartFail: 'Ahora no puedo dibujar el gráfico. Prueba en un rato.',
  feedbackAsk: '💬 Cuéntame qué mejorarías, qué te falla o qué echas de menos. Escríbelo en tu próximo mensaje: lo lee una persona del equipo y te puede contestar por aquí.\n\n(Si cambias de idea, escribe «cancelar».)',
  feedbackThanks: '¡Gracias! 🙏 Ya lo tenemos. Si hace falta, te contestamos por aquí.',
  feedbackCancel: 'Vale, sin problema 👍',
  feedbackReply: (t) => `💬 <b>Respuesta del equipo de Zblind:</b>\n\n${esc(t)}\n\n<i>Puedes contestar con «💬 Tu opinión».</i>`,
  dailyOn: '☀️ Resumen de la mañana encendido.',
  dailyOff: '🌙 Resumen de la mañana apagado.',
  deleteAsk: 'Esto borra tu cuenta y tus alertas. No hay vuelta atrás.\n\nSi lo tienes claro: /borrar_mis_datos confirmar',
  deleted: 'Hecho. Tus datos están borrados.',
  terms: [
    '<b>Términos y privacidad de Zblind</b>',
    '',
    '1. Zblind es gratuito y de código abierto. No hay pagos ni Premium.',
    '2. Zblind informa y enseña sobre Zcash. No es asesoramiento financiero ni recomienda comprar, vender o invertir, ni recomienda exchanges.',
    '3. Fuentes: Coinbase (precios), Maya Protocol (precio descentralizado) y el explorador de Nighthawk (datos de la red Zcash). Pueden fallar o retrasarse.',
    '4. Guardamos tu ID de Telegram, tu nombre de usuario, tu país, tus alertas y, solo si pides que la recuerde, tu dirección de cobro. También tu nombre de Telegram, por dónde llegaste al bot, por qué lección vas, cuántas preguntas haces al día (no su texto), el último día que lo usaste y las opiniones que nos mandas con «💬 Tu opinión», que lee una persona del equipo. Los códigos QR de cobro se hacen en nuestro servidor, sin servicios externos. No se vende ni se comparte. Para responder a tus preguntas usamos la inteligencia artificial de Cloudflare, que no guarda tus mensajes. /borrar_mis_datos borra todo eso de nuestra base de datos.',
    '5. Zcash es una marca de sus titulares; Zblind es un proyecto independiente de la comunidad.',
    '6. Responsable: riberasistemas (riberasistemas.com) · hola@riberasistemas.com',
  ].join('\n'),
};
