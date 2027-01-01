// Lo que la web hace en el aparato de cada persona. Nada de lo que se escribe aquí sale de él:
// solo el precio se pide fuera (a Coinbase), y solo cuando hace falta.

import { analyze } from './src/copias.js';
import { hasSecret } from './src/semilla.js';
import { addressKind, isShielded, paymentUri, unoPorCiento, zecAmount, shortAddr } from './src/cobro.js';
import { qrPng } from './src/qr.js';
import { fetchRates } from './src/market.js';
import { COUNTRIES } from './src/config.js';
import { parseNumber } from './src/nlu.js';
import { esc, fmt } from './src/render.js';
import { limpiaAviso } from './textos.js';

const $ = (id) => document.getElementById(id);
const raiz = document.documentElement.dataset.raiz;

// En modo privado el navegador puede negar el almacenamiento: entonces solo se pierde la memoria, no la web.
const memoria = {
  lee(k, d) { try { return JSON.parse(localStorage.getItem(`zblind:${k}`)) ?? d; } catch { return d; } },
  pon(k, v) { try { localStorage.setItem(`zblind:${k}`, JSON.stringify(v)); } catch { /* sin memoria */ } },
};

// El aviso de frase secreta es el mismo en los dos sitios donde se puede pegar algo
const SECRETO = '<h2>Para: eso parece una frase de recuperación o una clave privada</h2><p>La hemos borrado de la casilla. No se ha enviado ni guardado en ningún sitio, pero no la pegues en ninguna web, tampoco en esta: con ella, cualquiera vacía tu cartera.</p><p>Si ya la pegaste en otro sitio, crea una cartera nueva y pasa allí tu dinero cuanto antes.</p>';
function salida(html, clase = '') {
  const s = $('salida');
  s.className = `salida ${clase}`;
  s.innerHTML = html;
  s.hidden = false;
  if ($('veredicto')) $('veredicto').dataset.v = clase || 'info';
  if ($('previa')) $('previa').hidden = true;
  if ($('tapada')) $('tapada').hidden = true;
  s.scrollIntoView({ block: 'nearest' });
}

// Precio: sin cookies y sin decir desde qué página se pide
const pide = (url, o) => fetch(url, { signal: o.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
const SIN_PRECIO = 'Ahora mismo no podemos ver el precio. Comprueba tu conexión e inténtalo en un minuto.';

// --- curso ---
const leidas = new Set(memoria.lee('leidas', []));
if (document.body.dataset.leccion) {
  leidas.add(Number(document.body.dataset.leccion));
  memoria.pon('leidas', [...leidas]);
}
const pasos = [...document.querySelectorAll('[data-n]')];
for (const a of pasos) {
  if (!leidas.has(Number(a.dataset.n))) continue;
  a.classList.add('leida');
  const s = document.createElement('span');
  s.className = 'oculto';
  s.textContent = ' (leída)';
  a.append(s);
}
// La vitrina enseña el dibujo de la lección señalada; si no hay ninguna, el de la que toca
const ensena = (n) => { for (const d of document.querySelectorAll('[data-dib]')) d.hidden = d.dataset.dib !== String(n); };
if (document.querySelector('.vitrina')) {
  const toca = (pasos.find((a) => !leidas.has(Number(a.dataset.n))) || pasos[0]).dataset.n;
  ensena(toca);
  for (const a of pasos) a.onmouseenter = a.onfocus = () => ensena(a.dataset.n);
}

// --- portada: el pago se blinda solo una vez, para que se entienda que se puede cambiar ---
if ($('blindado') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const t = setTimeout(() => { $('blindado').checked = true; }, 2600);
  for (const r of [$('abierto'), $('blindado')]) for (const ev of ['click', 'focus']) r.addEventListener(ev, () => clearTimeout(t));
}
const empezar = $('empezar');
if (empezar && leidas.size) {
  const sigue = [...document.querySelectorAll('[data-n]')].find((a) => !leidas.has(Number(a.dataset.n)));
  if (sigue) { empezar.href = sigue.href; empezar.textContent = `Seguir por la lección ${sigue.dataset.n}`; }
  else empezar.textContent = 'Repasar el curso';
}

// --- comprobador de copias ---
const ejemplos = document.querySelector('.ejemplos');
if (ejemplos) {
  ejemplos.hidden = false;
  for (const b of ejemplos.querySelectorAll('button')) b.onclick = () => { $('sospechoso').value = b.dataset.ejemplo; $('comprobar').requestSubmit(); };
  // Si se cambia el texto, el resultado anterior ya no vale
  $('sospechoso').addEventListener('input', () => { $('salida').hidden = true; delete $('veredicto').dataset.v; });
}
const TITULO = {
  red: 'Cuidado: esto tiene pinta de copia o de estafa',
  ok: 'Todo lo que vemos coincide con lo oficial',
  unknown: 'No vemos señales claras de estafa, pero no podemos confirmarlo',
  info: 'Esto es lo que sabemos',
  empty: 'No hemos encontrado nada que comprobar',
};
const CIERRE = {
  red: 'No pulses enlaces, no envíes nada y no des tu frase. Si ya la diste, crea una cartera nueva y pasa allí lo que te quede cuanto antes.',
  empty: 'Pega el enlace, la cuenta o el mensaje tal como te llegó.',
};
$('comprobar')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const texto = $('sospechoso').value;
  if (hasSecret(texto)) { $('sospechoso').value = ''; return salida(SECRETO, 'red'); }
  const { verdict, lines } = analyze(texto);
  const orden = [...lines.filter((l) => l.startsWith('🚩')), ...lines.filter((l) => !l.startsWith('🚩'))];
  const lista = orden.map((l) => `<li>${limpiaAviso(l).replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '')}</li>`).join('');
  return salida(`<h2>${TITULO[verdict]}</h2>${lista && `<ul>${lista}</ul>`}<p>${CIERRE[verdict] || 'Si dudas, entra en <a href="https://z.cash/ecosystem" rel="noreferrer">z.cash/ecosystem</a> desde aquí en vez de usar el enlace que te pasaron.'}</p>`, verdict);
});

// --- cobrar en ZEC ---
const monedas = [...new Map(COUNTRIES.map((c) => [c.currency, c.currencyName])).entries()];
const opciones = (sel, lista) => lista.forEach(([v, t]) => sel.add(new Option(t, v)));
const MAL = {
  seed: null,
  testnet: 'Esa dirección es de la red de pruebas. Para cobrar de verdad hace falta una de la red principal: empieza por <code>u1</code> o <code>t1</code>.',
  sapling: 'Esa dirección es <b>Sapling</b> (empieza por <code>zs1</code>) y desde diciembre de 2026 ya no admite fondos nuevos: el pago no saldría. Actualiza tu cartera y copia tu dirección <b>unificada</b> (empieza por <code>u1</code>).',
  invalid: 'Esa dirección no cuadra: puede faltar o sobrar un carácter. Cópiala otra vez desde tu cartera, en «Recibir», y pégala entera.',
};
// En ZEC, una sola coma o punto siempre es decimal: «0,125» son 0,125 ZEC, no 125
const cantidad = (s, unidad) => (unidad === 'ZEC' && /^\d*[.,]\d+$/.test(s) ? Number(s.replace(',', '.')) : parseNumber(s));
let urlQr = null;
let urlUno = null;
// El 1 % voluntario: otro pago, con su propio código, que no cambia el cobro. El código solo se hace si se abre.
function ofreceUno(zec) {
  const address = $('cobrar').dataset.apoyo;
  const uno = unoPorCiento(zec);
  if (!address) return;
  const caja = document.createElement('details');
  caja.className = 'uno';
  caja.innerHTML = `<summary>${uno ? '¿Dejas el 1 % a Zblind?' : '¿Dejas algo a Zblind?'}</summary>
    <p>Es voluntario y va aparte: tu cobro no cambia. Cuando te hayan pagado, escanea este código con tu cartera${uno ? ` y dejas <b>${Number(zecAmount(uno)).toLocaleString('es-ES', { maximumFractionDigits: 8 })} ZEC</b>` : ' y pon lo que quieras'}. La comisión de la red va aparte.</p>
    <img class="qr" alt="Código QR para dejar una aportación voluntaria a Zblind">
    <p class="botones"><button type="button" class="claro">Copiar el enlace de aportación</button></p>
    <p class="nota">Para: <code>${esc(shortAddr(address))}</code>. Es un donativo: no da derecho a nada a cambio y no se puede devolver.</p>`;
  const uri = addressKind(address).then((kind) => paymentUri({ address, kind, zec: uno, concept: 'Apoyo a Zblind' }));
  caja.addEventListener('toggle', async () => {
    const img = caja.querySelector('img');
    if (!caja.open || img.src) return;
    const png = await qrPng(await uri);
    if (urlUno) URL.revokeObjectURL(urlUno);
    img.src = urlUno = URL.createObjectURL(new Blob([png], { type: 'image/png' }));
  });
  caja.querySelector('button').onclick = async (ev) => {
    try { await navigator.clipboard.writeText(await uri); ev.target.textContent = 'Copiado'; } catch { ev.target.textContent = 'No se ha podido copiar'; }
  };
  $('salida').append(caja);
}
if ($('cobrar')) {
  opciones($('unidad'), [['ZEC', 'ZEC'], ...monedas]);
  // Vista previa. Al tocar un dato se retira el código anterior, para que nadie enseñe uno que ya no cuadra
  let turno = 0;
  const previa = () => {
    turno++;
    $('salida').hidden = true;
    $('previa').hidden = false;
    const v = $('importe').value.trim();
    const dir = $('direccion').value.trim();
    $('p-importe').textContent = v ? `${v.slice(0, 16)} ${$('unidad').value}` : 'importe libre';
    $('p-concepto').textContent = $('concepto').value.trim();
    $('p-direccion').textContent = /^[ut]1\w{20,}$/.test(dir) ? `Para ${shortAddr(dir)}` : 'Falta tu dirección';
  };
  $('cobrar').addEventListener('input', previa);
  $('cobrar').addEventListener('submit', async (e) => {
    e.preventDefault();
    const mio = ++turno; // si se cambia algo mientras se prepara, este código ya no se enseña
    const address = $('direccion').value.trim();
    const concept = $('concepto').value.replace(/[<>]/g, '').trim().slice(0, 80);
    const kind = await addressKind(address);
    if (kind === 'seed' || hasSecret(address) || hasSecret(concept)) { $('cobrar').reset(); return salida(SECRETO, 'red'); }
    if (MAL[kind]) return salida(`<h2>Revisa la dirección</h2><p>${MAL[kind]}</p>`);

    const escrito = $('importe').value.trim();
    const unidad = $('unidad').value;
    let zec = escrito ? cantidad(escrito, unidad) : null;
    if (escrito && !(zec > 0)) return salida('<h2>Revisa el importe</h2><p>Escríbelo solo con números, por ejemplo <b>0,5</b>. Si lo dejas vacío, decide quien paga.</p>');
    let cambio = '';
    if (zec && unidad !== 'ZEC') {
      try {
        const rates = await fetchRates('ZEC', pide);
        if (!rates[unidad]) throw new Error('sin moneda');
        cambio = ` (${fmt(zec, zec % 1 ? 2 : 0)} ${esc(monedas.find(([m]) => m === unidad)[1])} al precio de ahora)`;
        zec /= rates[unidad];
      } catch { return salida(`<h2>Sin precio</h2><p>${SIN_PRECIO} También puedes poner el importe en ZEC.</p>`); }
    }
    if (zec && !(Number(zecAmount(zec)) > 0 && zec <= 21e6)) return salida('<h2>Revisa el importe</h2><p>Esa cantidad es demasiado pequeña o demasiado grande.</p>');

    const uri = paymentUri({ address, kind, zec, concept });
    const png = await qrPng(uri);
    if (mio !== turno) return undefined;
    if (urlQr) URL.revokeObjectURL(urlQr);
    urlQr = URL.createObjectURL(new Blob([png], { type: 'image/png' }));
    salida(`<h2>Tu código de cobro</h2>
      <img class="qr" src="${urlQr}" alt="Código QR con la petición de pago en ZEC">
      <p><b>Importe:</b> ${zec ? `${Number(zecAmount(zec)).toLocaleString('es-ES', { maximumFractionDigits: 8 })} ZEC${cambio}` : 'lo decide quien paga'}<br>
      ${concept ? `<b>Concepto:</b> ${esc(concept)}<br>` : ''}<b>Para:</b> <code>${esc(shortAddr(address))}</code>, ${isShielded(kind) ? 'blindada' : 'transparente'}</p>
      ${isShielded(kind) ? '' : '<p><b>Ojo:</b> con una dirección transparente, el importe y la dirección se ven en público. Si puedes, usa una unificada (<code>u1</code>).</p>'}
      <p>Quien te paga lo escanea con su cartera de Zcash y le sale todo rellenado. Antes de enseñarlo, escanéalo tú y comprueba que la dirección es la tuya.</p>
      <p class="botones"><a class="boton" href="${urlQr}" download="cobro-zec.png">Guardar la imagen</a> <button type="button" class="claro" id="copiar">Copiar el enlace de pago</button></p>`);
    ofreceUno(zec);
    $('copiar').onclick = async (ev) => {
      try { await navigator.clipboard.writeText(uri); ev.target.textContent = 'Copiado'; } catch { ev.target.textContent = 'No se ha podido copiar'; }
    };
    return undefined;
  });
}

// --- apoyar ---
for (const e of document.querySelectorAll('[data-hasta]')) e.hidden = Date.now() > Date.parse(e.dataset.hasta);
if ($('aporta')) {
  const address = $('aporta').dataset.dir;
  let vez = 0;
  const pinta = async () => {
    const mio = ++vez;
    const v = document.querySelector('[name=tramo]:checked').value;
    const png = await qrPng(paymentUri({ address, kind: await addressKind(address), zec: v ? cantidad(v, 'ZEC') : null, concept: 'Apoyo a Zblind' }));
    if (mio !== vez) return;
    if (urlQr) URL.revokeObjectURL(urlQr);
    $('qr-apoyo').src = urlQr = URL.createObjectURL(new Blob([png], { type: 'image/png' }));
    $('aporta').hidden = false;
  };
  $('aporta').addEventListener('change', pinta);
  $('copia-apoyo').onclick = async (e) => { try { await navigator.clipboard.writeText(address); e.target.textContent = 'Copiada'; } catch { e.target.textContent = 'No se ha podido copiar'; } };
  pinta();
}

// --- precio ---
if ($('precio')) {
  const sel = $('pais');
  opciones(sel, COUNTRIES.map((c) => [c.id, c.label.replace(/^[^\p{L}]+/u, '')]));
  sel.value = memoria.lee('pais', 'ot');
  const ver = async () => {
    const c = COUNTRIES.find((x) => x.id === sel.value) || COUNTRIES.at(-1);
    const n = (v, m) => v.toLocaleString(c.locale, { style: 'currency', currency: m, maximumFractionDigits: v >= 1000 ? 0 : 2 });
    $('ver').disabled = true;
    try {
      const r = await fetchRates('ZEC', pide);
      salida(`<p class="cifra">${n(r[c.currency], c.currency)}</p><p>Es lo que vale <b>1 ZEC</b> en ${c.currencyName}.${c.currency === 'USD' ? '' : ` En dólares, ${n(r.USD, 'USD')}.`}</p>
        <p class="nota">Fuente: Coinbase, ${new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} h. El precio cambia mucho. Esto es información, no un consejo de inversión.</p>`);
    } catch { salida(`<h2>Sin precio</h2><p>${SIN_PRECIO}</p>`); }
    $('ver').disabled = false;
    $('ver').textContent = 'Actualizar';
  };
  sel.onchange = () => { memoria.pon('pais', sel.value); if (!$('salida').hidden) ver(); };
  $('precio').addEventListener('submit', (e) => { e.preventDefault(); ver(); });
}

// Para leer el curso sin conexión
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(`${raiz}sw.js`).catch(() => {});
