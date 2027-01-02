// Construye la web de Zblind: archivos fijos, sin servidor ni dependencias. Uso: npm run web → web/dist
// Cada lección es una página que se lee sin JavaScript. Los textos salen de src/, los mismos que usa el bot.
// Los enlaces son relativos: la misma carpeta sirve en un dominio propio, en GitHub Pages o en otro sitio.

import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LESSONS, LESSON_DOLARES, LESSON_CUANTICA, PRIVACY_GUIDE, SAPLING_PAUSA } from '../src/lessons.js';
import { LESSON_COPIAS } from '../src/copias.js';
import { CAMBIOS } from '../web/textos.js';
import { GUIAS, RESUMENES } from './guias.js';
import { ONDAS, DEFS, EXTRA, LECCION, SELLO, ESLABON, pago } from './dibujos.js';

const conf = (k) => readFileSync(join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'wrangler.toml'), 'utf8').match(new RegExp(`^${k} = "([^"]+)"`, 'm'))[1];
// Las mismas direcciones de apoyo que enseña el bot
const [DONAR, ZECFUND, GIVETH] = ['DONAR_DIRECCION', 'DONAR_ZECFUND', 'DONAR_GIVETH'].map(conf);
export const WEB = 'https://zblind.org/';
const AQUI = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MODULOS = ['copias', 'semilla', 'cobro', 'qr', 'market', 'config', 'nlu', 'render', 'lessons'];
// src/region.js usa una pieza de servidor (async_hooks); en el navegador solo hay una persona y basta con esto
const REGION = "export const withCountry = (_, fn) => fn();\nexport const currentCountry = () => null;\nexport const currentLocale = () => 'es-ES';\n";

const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sinEmoji = (s) => s.replace(/(\d)\uFE0F?\u20E3\s*/gu, '$1. ').replace(/\p{Extended_Pictographic}[\uFE0F\u200D]*\s*/gu, '');
const plano = (s) => s.replace(/<[^>]+>/g, '');

/** Líneas de una lección del bot → HTML: párrafos, listas, pasos numerados y subtítulos. */
export function aHtml(lineas) {
  const out = [];
  let lista = null;
  const cierra = () => { if (lista) out.push(`</${lista}>`); lista = null; };
  for (const bruta of lineas) {
    const l = sinEmoji(bruta).trim().replace(/<b>z\.cash\/ecosystem<\/b>/g, '<a href="https://z.cash/ecosystem">z.cash/ecosystem</a>')
      .replace('<b>zechub.wiki</b>', '<a href="https://zechub.wiki">zechub.wiki</a>').replace('<b>z.cash</b>', '<a href="https://z.cash">z.cash</a>');
    if (!l) { cierra(); continue; }
    const m = l.match(/^(?:(•)|\d+\.)\s+(.*)$/);
    if (m) {
      const tipo = m[1] ? 'ul' : 'ol';
      if (lista !== tipo) { cierra(); out.push(`<${tipo}>`); lista = tipo; }
      out.push(`<li>${m[2]}</li>`);
      continue;
    }
    cierra();
    const h = l.match(/^<b>([^<]+)<\/b>(?:\s*\(([^)]+)\))?$/);
    out.push(h ? `<h2>${h[1]}${h[2] ? ` (${h[2]})` : ''}</h2>` : `<p>${l}</p>`);
  }
  cierra();
  return out.join('\n');
}

const usados = new Set();
const paraWeb = (lineas) => lineas.map((l) => CAMBIOS.reduce((t, [de, a], i) => {
  if (!t.includes(de)) return t;
  usados.add(i);
  return t.replace(de, a);
}, l));

// Portada: el mismo pago, a la vista o blindado. Se cambia con dos botones de opción, también sin JavaScript.
const FILAS = [['Envía', 't1Rk…8vQz'], ['Recibe', 't1Mb…4hWn'], ['Importe', '2 ZEC']];
const PAGO = `<div class="pago"><fieldset><legend>El mismo pago, visto desde fuera</legend>
<input type="radio" name="pago" id="abierto" checked><label for="abierto">Transparente</label><input type="radio" name="pago" id="blindado"><label for="blindado">Blindado</label></fieldset>
<div class="escena">${pago()}</div>
<dl>${FILAS.map(([k, v]) => `<div><dt>${k}</dt><dd><span class="ab">${v}</span><span class="ce tapa"><span class="oculto">no se ve</span></span></dd></div>`).join('')}</dl>
<p class="ab">Cualquiera puede ver quién paga, a quién y cuánto.</p><p class="ce">Se ve que ha habido un pago. No quién, a quién ni cuánto.</p></div>`;

function pagina({ ruta, titulo, resumen, cuerpo, activo = '', leccion = '', js = true, indexar = true }) {
  const raiz = '../'.repeat(ruta.split('/').filter(Boolean).length) || './';
  const nav = [['curso/', 'Curso'], ['comprobar/', '¿Es una copia?'], ['cobrar/', 'Cobrar en ZEC'], ['precio/', 'Precio']];
  const apoyar = `<a class="apoyar" href="${raiz}apoyar/"${activo === 'apoyar/' ? ' aria-current="page"' : ''}>Apoyar</a>`;
  return `<!doctype html>
<html lang="es" data-raiz="${raiz}">
<head>
<meta charset="utf-8">
<title>${titulo}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${plano(resumen).replace(/"/g, '&quot;')}">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' blob:; connect-src 'self' https://api.coinbase.com; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta property="og:title" content="${titulo}"><meta property="og:description" content="${plano(resumen).replace(/"/g, '&quot;')}"><meta property="og:type" content="website"><meta property="og:locale" content="es_ES">
${indexar ? `<link rel="canonical" href="${WEB}${ruta}"><meta property="og:url" content="${WEB}${ruta}">` : '<meta name="robots" content="noindex">'}<meta property="og:image" content="${WEB}iconos/vista-previa.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="675"><meta property="og:image:alt" content="Zblind: aprende Zcash desde cero, en español"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0c0c0e">
<link rel="icon" href="${raiz}iconos/zblind-192.png"><link rel="apple-touch-icon" href="${raiz}iconos/zblind-192.png">
<link rel="manifest" href="${raiz}manifest.webmanifest">
<link rel="stylesheet" href="${raiz}estilo.css">
${js ? `<script type="module" src="${raiz}app.js"></script>` : ''}
</head>
<body${leccion ? ` data-leccion="${leccion}"` : ''}>
${DEFS}
<a class="saltar" href="#contenido">Ir al contenido</a>
<header><div><a class="marca" href="${raiz}"><img src="${raiz}iconos/zblind-192.png" alt="" width="38" height="38">Zblind</a>
<nav aria-label="Principal">${nav.map(([h, t]) => `<a href="${raiz}${h}"${activo === h ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${apoyar}</div></header>
<main id="contenido">
${cuerpo.replaceAll('{{raiz}}', raiz)}
</main>
<div class="cenefa"></div>
<footer class="banda"><div>
<p>Zblind enseña Zcash en español, gratis y con código abierto. Da información y formación, nunca consejos de inversión.</p>
<p class="enlaces">${GUIAS.map((g) => `<a href="${raiz}${g.ruta}">${g.menu}</a>`).join('')}<a href="${raiz}apoyar/">Apoya Zblind</a><a href="${raiz}acerca/">Qué es y qué hace con tus datos</a><a href="https://github.com/riberasistemas/zblind">Código en GitHub</a><a href="https://t.me/ZblindBot">Zblind en Telegram</a><a href="https://zcashesp.com">Zcash en Español</a></p>
</div></footer>
</body>
</html>
`;
}

export function construye(destino = join(AQUI, 'web/dist')) {
  usados.clear();
  const P = []; // [ruta, html]
  const pon = (o) => P.push([o.ruta, pagina(o)]);

  const curso = LESSONS.map((l, i) => {
    const t = l.title.replace(/^\d+\.\s*/, '');
    return { n: i + 1, t, ruta: `curso/${i + 1}-${slug(t)}/`, html: aHtml(paraWeb(l.text)) };
  });
  const extras = [
    { l: LESSON_COPIAS, ruta: 'curso/copias-falsas/', dib: EXTRA.copias },
    { l: { title: 'Guía rápida de privacidad', text: PRIVACY_GUIDE.slice(1) }, ruta: 'curso/guia-de-privacidad/', dib: EXTRA.privacidad },
    { l: LESSON_DOLARES, ruta: 'curso/dolares-digitales/', dib: EXTRA.dolares },
    { l: LESSON_CUANTICA, ruta: 'curso/ordenadores-cuanticos/', dib: EXTRA.cuantica },
  ].map(({ l, ruta, dib }) => {
    const t = sinEmoji(l.title).replace(/^Lección extra:\s*/i, '');
    return { t: t[0].toUpperCase() + t.slice(1), ruta, dib, html: aHtml(paraWeb(l.text)) };
  });
  const viejos = CAMBIOS.filter((_, i) => !usados.has(i)).map(([de]) => de);
  if (viejos.length) throw new Error(`Estas frases ya no están en las lecciones; revisa web/textos.js:\n- ${viejos.join('\n- ')}`);

  // El curso es una cadena: cada lección leída cierra su bloque
  const dibujo = (c) => (c.n ? LECCION[c.n - 1]() : c.dib());
  const cadena = `<div class="curso"><ol class="cadena">${curso.map((c) => `<li><a href="{{raiz}}${c.ruta}" data-n="${c.n}"><span class="bloque">${ESLABON}</span><i>${c.n}</i><span>${c.t}</span></a></li>`).join('')}</ol>
<div class="vitrina" aria-hidden="true">${curso.map((c) => `<div data-dib="${c.n}"${c.n > 1 ? ' hidden' : ''}>${dibujo(c)}<p>${c.t}</p></div>`).join('')}</div></div>`;
  const listaExtra = `<ul class="extras">${extras.map((c) => `<li><a href="{{raiz}}${c.ruta}"><span class="marco">${dibujo(c)}</span><span>${c.t}</span></a></li>`).join('')}</ul>`;
  const tira = (n) => `<nav class="tira" aria-label="Lecciones del curso"><ol>${curso.map((c) => `<li><a href="{{raiz}}${c.ruta}" data-n="${c.n}"${c.n === n ? ' aria-current="page"' : ''}><span class="bloque">${ESLABON}</span><i>${c.n}</i><span>${c.t}</span></a></li>`).join('')}</ol></nav>`;
  const sigue = (c, t) => `<a class="despues" href="{{raiz}}${c.ruta}"><span class="marco">${dibujo(c)}</span><span><small>${t}</small>${c.t}</span></a>`;

  const SIN_JS = '<noscript><p>Esta herramienta necesita JavaScript. El curso se lee sin él.</p></noscript>';
  const SALIDA = '<div id="salida" class="salida" role="status" hidden></div>';
  const COMPROBADOR = `<div class="lupa"><div>${SIN_JS}
<form id="comprobar"><label for="sospechoso">Lo que te ha llegado <small>Nunca pegues tu frase de recuperación, ni aquí ni en ningún sitio.</small></label><textarea id="sospechoso" required maxlength="4000" autocomplete="off" spellcheck="false" placeholder="Un enlace, una cuenta o el mensaje entero"></textarea>
<div class="botones"><button>Comprobar</button></div>
<div class="ejemplos" hidden><span>Prueba con un ejemplo:</span><button type="button" data-ejemplo="Hola, soy del soporte de Zodl. Tu cartera está bloqueada. Verifícala hoy en https://zodl-soporte.com">falso soporte</button><button type="button" data-ejemplo="https://zodl.com">web oficial</button></div></form></div>
<div class="veredicto" id="veredicto"><div class="sello" aria-hidden="true">${SELLO.duda}${SELLO.ok}${SELLO.red}</div><p class="espera">Aquí verás si tiene señales de estafa y por qué.</p>${SALIDA}</div></div>`;

  pon({
    ruta: '', titulo: 'Zblind, Zcash desde cero en español', resumen: 'Curso gratis de Zcash en español para principiantes: diez lecciones cortas, sin registro y con código abierto.',
    cuerpo: `<section class="portada banda"><div><h1>Aprende Zcash desde cero</h1><div class="dentro"><div class="lema"><p>Diez lecciones de un minuto, en español claro. Gratis, sin registro y para quien no sabe nada del tema.</p>
<div class="botones"><a class="boton" id="empezar" href="{{raiz}}${curso[0].ruta}">Empezar el curso</a></div></div>
${PAGO}</div></div></section>
<section class="banda aviso"><p><b>Si tienes ZEC en Sapling (direcciones que empiezan por zs1):</b> ${SAPLING_PAUSA[0].toLowerCase()}${SAPLING_PAUSA.slice(1)} <a href="{{raiz}}curso/ordenadores-cuanticos/">Qué hacer</a></p></section>
<section class="banda"><h2>Cada lección cierra un bloque</h2><p class="entrada">Empieza por la primera aunque no hayas tenido nunca una criptomoneda. Cuando leas las diez, la cadena quedará completa.</p>${cadena}</section>
<section class="banda ocre"><h2>¿Te ha llegado algo raro?</h2><p class="entrada">Lo comparamos con la lista oficial de Zcash y buscamos las señales típicas de estafa. No sale de tu aparato.</p>${COMPROBADOR}</section>
<section class="banda"><div class="cobro"><div><h2>Que te paguen en ZEC</h2><p class="entrada">Pon el importe y el concepto, y enseña el código QR. El dinero va de cartera a cartera: nosotros no lo tocamos.</p><a class="boton" href="{{raiz}}cobrar/">Hacer un cobro</a></div><div class="marco">${LECCION[5]()}</div></div></section>
<section class="banda"><h2>Dos guías para leer con calma</h2><ul class="extras dos">${GUIAS.map((g) => `<li><a href="{{raiz}}${g.ruta}"><span class="marco">${LECCION[g.dib]()}</span><span>${g.h1}</span></a></li>`).join('')}</ul></section>
<section class="banda"><h2>Para seguir</h2>${listaExtra}</section>
<section class="banda apoyo"><div><h2>Mantén Zblind libre</h2><p class="entrada">No hay anuncios ni versión de pago. Lo sostiene quien decide aportar, y no hace falta dar tu nombre.</p></div><a class="boton" href="{{raiz}}apoyar/">Apoyar Zblind</a></section>`,
  });

  pon({ ruta: 'curso/', activo: 'curso/', titulo: 'Curso de Zcash desde cero · Zblind', resumen: RESUMENES['curso/'],
    cuerpo: `<section class="banda"><h1>Zcash desde cero</h1><p class="entrada">Diez lecciones de un minuto. Cada una que lees cierra su bloque, y tu avance se guarda solo en este aparato.</p>${cadena}</section><section class="banda"><h2>Lecciones extra</h2>${listaExtra}</section>` });

  curso.forEach((c, i) => pon({
    ruta: c.ruta, activo: 'curso/', leccion: c.n, titulo: `${c.t} · Curso de Zcash`, resumen: RESUMENES[c.n],
    cuerpo: `<div class="banda"><div class="lectura">${tira(c.n)}<article><div class="lamina">${dibujo(c)}</div><div class="texto"><p class="paso">Lección ${c.n} de ${curso.length}</p><h1>${c.t}</h1>
${c.html}</div>
<div class="sigue">${curso[i + 1] ? sigue(curso[i + 1], 'Siguiente lección') : sigue(extras[1], 'Has terminado el curso. Ahora, la práctica')}${curso[i + 1] ? '' : '<p class="gracias">¿Te ha servido? <a href="{{raiz}}apoyar/">Ayuda a que siga siendo gratis</a>.</p>'}${i ? `<a class="antes" href="{{raiz}}${curso[i - 1].ruta}">Anterior: ${curso[i - 1].t}</a>` : ''}</div></article></div></div>`,
  }));
  extras.forEach((c) => pon({ ruta: c.ruta, activo: 'curso/', titulo: `${c.t} · Zblind`, resumen: RESUMENES[c.ruta],
    cuerpo: `<div class="banda"><div class="lectura">${tira(0)}<article><div class="lamina">${dibujo(c)}</div><div class="texto"><p class="paso">Lección extra</p><h1>${c.t}</h1>\n${c.html}</div></article></div></div>` }));

  GUIAS.forEach((g) => pon({ ruta: g.ruta, titulo: g.titulo, resumen: g.resumen,
    cuerpo: `<div class="banda"><div class="lectura">${tira(0)}<article><div class="lamina">${LECCION[g.dib]()}</div><div class="texto"><p class="paso">Guía</p><h1>${g.h1}</h1>\n${g.html}</div></article></div></div>` }));

  pon({ ruta: 'comprobar/', activo: 'comprobar/', titulo: '¿Es una copia o una estafa? · Zblind', resumen: 'Pega un enlace, una cuenta o un mensaje sobre Zcash y mira si tiene señales de estafa. No sale de tu aparato.',
    cuerpo: `<section class="banda ocre"><h1>¿Es esto una copia?</h1><p class="entrada">Pega lo que te parezca sospechoso: un enlace, una cuenta de Telegram, una dirección de Zcash o el mensaje entero. También vale solo un nombre, como «zodl».</p>${COMPROBADOR}
<p class="nota">Son reglas fijas, sin inteligencia artificial, y todo ocurre en tu navegador. Que algo no esté en la lista no significa que sea falso. <a href="{{raiz}}curso/copias-falsas/">Aprende a detectarlas tú</a>.</p></section>` });
  pon({ ruta: 'cobrar/', activo: 'cobrar/', titulo: 'Cobrar en ZEC con un código QR · Zblind', resumen: 'Haz un código QR para que te paguen en Zcash, con importe y concepto. De cartera a cartera y sin registro.',
    cuerpo: `<section class="banda"><h1>Cobrar en ZEC</h1><p class="entrada">Prepara un código QR para que te paguen. El dinero va directo de una cartera a otra: Zblind no lo toca ni guarda tu dirección.</p><div class="caja"><div>${SIN_JS}
<form id="cobrar" autocomplete="off" data-apoyo="${DONAR}"><label for="direccion">Tu dirección para recibir <small>Mejor la que empieza por u1. Está en tu cartera, en «Recibir». Nunca tu frase de recuperación.</small></label><input id="direccion" required spellcheck="false" autocapitalize="off">
<div class="importe"><label for="importe">Importe <small>Vacío: decide quien paga</small><input id="importe" inputmode="decimal" placeholder="0,5"></label><label for="unidad">Moneda<select id="unidad"></select></label></div>
<label for="concepto">Concepto, si quieres <small>Lo verá quien paga. Por ejemplo, «Clase de inglés».</small></label><input id="concepto" maxlength="80"><div><button>Hacer el código</button></div></form>
<p class="nota">Si pones el importe en tu moneda, pedimos el precio a Coinbase. Lo demás no sale de tu aparato.</p></div>
<div class="tique"><div id="previa"><p class="paso">Vas a pedir</p><p class="cifra" id="p-importe">importe libre</p><p id="p-concepto"></p><p id="p-direccion">Falta tu dirección</p></div>${SALIDA}</div></div></section>` });
  pon({ ruta: 'precio/', activo: 'precio/', titulo: 'Precio de Zcash en tu moneda · Zblind', resumen: RESUMENES['precio/'],
    cuerpo: `<section class="banda precio"><h1>¿Cuánto vale 1 ZEC?</h1>${SIN_JS}<div class="tapada" id="tapada" aria-hidden="true"></div>${SALIDA}
<form id="precio"><label for="pais">Tu país</label><select id="pais"></select><button id="ver">Destapar el precio</button></form>
<p class="nota">Al pulsar, tu navegador pide el precio a Coinbase, que puede ver tu dirección de internet.</p></section>` });
  pon({ ruta: 'apoyar/', activo: 'apoyar/', titulo: 'Apoya Zblind · Zcash en español', resumen: 'Zblind es gratis y de código abierto. Apóyalo en ZEC blindado, en ETH o dólares digitales, o sin dinero.',
    cuerpo: `<section class="banda"><h1>Apoya Zblind</h1><p class="entrada">El curso y las herramientas son gratis para todos, sin anuncios. Lo que se aporta paga tiempo: poner al día las lecciones cuando cambia Zcash, escribir otras nuevas y contestar a la gente.</p>
<div class="caja aporta"><div class="tique"><h2>En ZEC, blindado</h2><p>De tu cartera a la nuestra, sin intermediarios. Si pagas desde una dirección blindada, no se ve quién eres. El importe puede sumar en el total público de ZecFund.</p>${SIN_JS}
<div id="aporta" data-dir="${DONAR}" hidden><fieldset class="tramos"><legend>¿Cuánto?</legend>${['0,01', '0,05', '0,1', ''].map((v, i) => `<input type="radio" name="tramo" id="tramo${i}" value="${v}"${i === 1 ? ' checked' : ''}><label for="tramo${i}">${v ? `${v} ZEC` : 'Lo elijo yo'}</label>`).join('')}</fieldset>
<img class="qr" id="qr-apoyo" alt="Código QR para aportar en ZEC"><p class="botones"><button type="button" id="copia-apoyo">Copiar la dirección</button></p></div>
<p class="nota">Dirección de aportaciones: <code>${DONAR}</code></p></div>
<div><h2>Otras formas</h2><ul class="formas">
<li><a href="${ZECFUND}">Campaña en ZecFund</a><span>También en ZEC. El total recaudado se comprueba en público.</span></li>
<li><a href="${GIVETH}">Página en Giveth</a><span>En ETH o dólares digitales. <b data-hasta="2027-01-10T23:59:59Z" hidden>Hasta el 10 de enero estamos en su ronda de invierno, donde cuenta mucho cuánta gente apoya, aunque sea con poco.</b></span></li>
<li><a href="https://github.com/riberasistemas/zblind/issues">Aporta sin dinero</a><span>Corrige una lección, avisa de un fallo o propón un tema en GitHub.</span></li></ul>
<p class="nota">Es un donativo: no da derecho a nada a cambio y no se puede devolver. Antes de enviar, comprueba la dirección.</p></div></div></section>` });
  pon({ ruta: 'acerca/', titulo: 'Qué es Zblind y qué hace con tus datos', resumen: 'Zblind es un proyecto educativo gratuito y de código abierto sobre Zcash en español. La web no tiene cuentas, publicidad ni contadores.',
    cuerpo: `<section class="banda"><div class="texto"><h1>Qué es Zblind</h1><p>Un proyecto educativo, gratuito y de código abierto, para que cualquiera pueda entender Zcash en español empezando desde cero. Sin publicidad, sin versión de pago y sin recomendarte qué comprar.</p>
<h2>Tus datos</h2><ul><li>No hay cuentas, publicidad, cookies ni contadores de visitas.</li><li>Tu avance en el curso y tu país se guardan solo en tu navegador. Si borras los datos del sitio, desaparecen.</li><li>Lo que pegas en el comprobador y los datos de tus cobros no salen de tu aparato.</li><li>El precio se pide a Coinbase, solo cuando lo pides tú. Coinbase puede ver tu dirección de internet.</li><li>Como en cualquier web, el servidor que la aloja ve tu dirección de internet al entregarte la página.</li></ul>
<h2>También en Telegram</h2><p>El bot <a href="https://t.me/ZblindBot">@ZblindBot</a> tiene el mismo curso y añade alertas de precio, un resumen diario y preguntas libres. La web funciona aunque Telegram no lo haga.</p>
<h2>Ayudar</h2><p>El código tiene licencia BSD: puedes copiarlo, mejorarlo o montar tu propia versión. Si ves un error, <a href="https://github.com/riberasistemas/zblind/issues">cuéntanoslo en GitHub</a>.</p></div></section>` });

  // --- escribir ---
  rmSync(destino, { recursive: true, force: true });
  mkdirSync(join(destino, 'src'), { recursive: true });
  for (const [ruta, html] of P) { mkdirSync(join(destino, ruta), { recursive: true }); writeFileSync(join(destino, ruta, 'index.html'), html); }
  for (const f of ['app.js', 'estilo.css', 'textos.js', 'fuentes', 'iconos']) cpSync(join(AQUI, 'web', f), join(destino, f), { recursive: true });
  for (const m of MODULOS) cpSync(join(AQUI, 'src', `${m}.js`), join(destino, 'src', `${m}.js`));
  writeFileSync(join(destino, 'src/region.js'), REGION);
  writeFileSync(join(destino, 'ondas.svg'), ONDAS);
  // Página de «no existe»: puede salir en cualquier ruta, así que sus enlaces parten de la raíz
  writeFileSync(join(destino, '404.html'), pagina({ ruta: '', titulo: 'Página no encontrada · Zblind', resumen: 'Esta página no existe.', js: false, indexar: false,
    cuerpo: '<section class="banda"><h1>Esta página no existe</h1><p class="entrada">Puede que el enlace esté mal escrito o que hayamos movido la página.</p><p class="entrada"><a class="boton" href="{{raiz}}curso/">Ir al curso</a></p></section>' }).replaceAll('="./', '="/'));
  writeFileSync(join(destino, '_headers'), `/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: no-referrer\n  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()\n  Strict-Transport-Security: max-age=31536000\n`);
  writeFileSync(join(destino, 'manifest.webmanifest'), JSON.stringify({ name: 'Zblind, Zcash en español', short_name: 'Zblind', lang: 'es', start_url: './', scope: './', display: 'standalone', background_color: '#0c0c0e', theme_color: '#0c0c0e', icons: [192, 512].map((s) => ({ src: `iconos/zblind-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })) }));

  // Para buscadores e IA: la lista de páginas, sacada de las que se generan, y dónde encontrarla
  writeFileSync(join(destino, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${P.map(([r]) => `  <url><loc>${WEB}${r}</loc></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(join(destino, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${WEB}sitemap.xml\n`);

  // Sin conexión: primero la red, para no enseñar consejos viejos; si no hay, la última copia guardada
  const rutas = ['manifest.webmanifest', 'app.js', 'estilo.css', 'ondas.svg', 'textos.js', 'fuentes/JetBrainsMono-Bold.woff', 'iconos/zblind-192.png', ...[...MODULOS, 'region'].map((m) => `src/${m}.js`), ...P.map(([r]) => r || './')];
  const huella = createHash('sha256');
  for (const r of rutas) huella.update(readFileSync(join(destino, r === './' ? 'index.html' : r.endsWith('/') ? `${r}index.html` : r)));
  writeFileSync(join(destino, 'sw.js'), `const C='zblind-${huella.digest('hex').slice(0, 12)}';const R=${JSON.stringify(rutas)};
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(R)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('zblind-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
`);
  return { destino, paginas: P.map(([r]) => r), archivos: readdirSync(destino, { recursive: true }).length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { destino, paginas, archivos } = construye();
  console.log(`${paginas.length} páginas, ${archivos} archivos → ${destino}`);
}
