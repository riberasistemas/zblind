// Fallos encontrados en la auditoría del 22/12/2026: que no vuelvan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDb } from '../src/db.js';
import { d1Shim } from '../scripts/d1-shim.js';
import { createBot } from '../src/bot.js';
import { createEngine } from '../src/engine.js';
import { loadConfig } from '../src/config.js';
import { drainOutbox } from '../src/telegram.js';
import { hasSecret } from '../src/semilla.js';
import { analyze, report } from '../src/copias.js';
import { quickIntent } from '../src/nlu.js';
import { LESSONS } from '../src/lessons.js';
import { NODES } from '../src/render.js';

const T0 = Date.UTC(2026, 11, 22, 8, 1); // 9:01 en Madrid
const SEED = 'abandon ability able about above absent absorb abstract absurd abuse access accident';
const SEED_ES = 'ábaco abdomen abeja abierto abogado abono aborto abrazo abrir abuelo abuso acabar';

function setup(vars = {}, cfg = {}) {
  const d1 = d1Shim(), db = createDb(d1), sent = [], calls = [], ai = [];
  const src = { rates: { USD: 772, EUR: 700, MXN: 14000, BTC: 0.01 } };
  let now = T0;
  const conf = { ...loadConfig({ ADMIN_IDS: '999', ...vars }), ...cfg };
  const data = {
    fetchRates: async () => { if (!src.rates) throw new Error('caído'); return src.rates; },
    fetchCandles: async () => [], fetchMaya: async () => ({ usd: 770 }),
    fetchNetwork: async () => ({ height: 1, supply: 1, pools: {}, shieldedPct: 0.3 }),
  };
  const api = { async call(method, params) { calls.push({ method, params }); if (method === 'sendMessage') sent.push(params); return { message_id: 1 }; } };
  const bot = createBot({ api, db, cfg: conf, clock: () => now, ai: { run: async (_m, p) => { ai.push(JSON.stringify(p)); return { response: 'IA' }; } }, data });
  const engine = createEngine({ db, cfg: conf, data, log: {} });
  return {
    d1, db, sent, calls, ai, src, engine,
    at: (t) => (now = t),
    msg: (text, id = 5) => bot.handleUpdate({ message: { message_id: 77, from: { id, first_name: 'Ana' }, chat: { id, type: 'private' }, text } }),
    tap: (d, id = 5) => bot.handleUpdate({ callback_query: { id: 'c', from: { id }, data: d } }),
    last: (id = 5) => sent.filter((m) => m.chat_id === id).at(-1)?.text,
  };
}

test('frase de recuperación: se detecta suelta, numerada, con texto, con una errata y en español', () => {
  const words = SEED.split(' ');
  for (const t of [SEED, `mi frase es ${SEED} ayuda`, words.map((w, i) => `${i + 1}. ${w}`).join('\n'), SEED.replace('absent', 'absennt'), SEED_ES, SEED.toUpperCase(), 'secret-extended-key-main1qqqq']) assert.ok(hasSecret(t), t);
  for (const t of ['hola quiero saber como puedo comprar zcash desde mexico con poco dinero', 'No entiendo la diferencia entre una dirección transparente y una blindada, ¿me la explicas con un ejemplo de la vida diaria?', 'Send your ZEC to this secure address to stay safe after Bonsai and get your reward today', words.slice(0, 6).join(' ')]) assert.ok(!hasSecret(t), t);
  for (const l of LESSONS) assert.ok(!hasSecret(l.text.join(' ')), l.title);
});

test('frase de recuperación: en ningún modo se guarda, se reenvía o llega a la IA, y se borra del chat', async () => {
  for (const before of [null, '/opinion', '/copia', '/cobrar']) {
    const s = setup();
    if (before) await s.msg(before);
    await s.msg(SEED);
    assert.match(s.last(), /frase de recuperación[\s\S]*He borrado tu mensaje/, String(before));
    assert.ok(s.calls.some((c) => c.method === 'deleteMessage' && c.params.message_id === 77));
    assert.equal(s.ai.length, 0);
    assert.ok(!JSON.stringify(s.sent).includes('abandon'));
    assert.ok(!JSON.stringify((await s.d1.prepare('SELECT * FROM kv').all()).results).includes('abandon'));
  }
  const s = setup();
  await s.msg(`/copia ${SEED}`);
  assert.match(s.last(), /frase de recuperación/);
});

test('/borrar_mis_datos no deja ninguna fila de la persona ni toca las de otra', async () => {
  const s = setup();
  for (const id of [5, 15]) { await s.msg('/opinion', id); await s.msg('más lecciones', id); await s.db.kvSet(`donask:${id}`, 1); }
  await s.msg('/borrar_mis_datos confirmar');
  const keys = (await s.d1.prepare('SELECT k FROM kv').all()).results.map((r) => r.k);
  assert.deepEqual(keys.filter((k) => /:5$/.test(k)), []);
  assert.equal(keys.filter((k) => /:15$/.test(k) && /^(opinion|donask)/.test(k)).length, 2);
});

test('comprobador: los disfraces no pasan por oficiales', () => {
  for (const t of ['https://zodl.com:x@evil.com/login', 'https://z.cash@evil.com', 'https://zоdl.com', 'https://xn--zdl-jmc.com']) assert.equal(analyze(t).verdict, 'red', t);
  assert.notEqual(analyze('https://github.com/malo/robo?x=github.com/riberasistemas/zblind').verdict, 'ok');
  assert.notEqual(analyze('https://zecfund.me/f/otra-campana').verdict, 'ok');
  assert.match(analyze('https://z.cash@evil.com').lines.join(), /lleva a <code>evil\.com/);
});

test('comprobador: nuestras páginas y nuestros nodos no salen como copias', () => {
  for (const t of ['https://zecfund.me/f/zblind-learn-zcash-in-spanish-free-and-ad-free', 'https://www.giveth.io/project/zblind-learn-zcash-in-spanish', 'https://github.com/riberasistemas/zblind', 'https://www.youtube.com/@zcashesp', ...NODES.map(([h]) => h)]) assert.equal(analyze(t).verdict, 'ok', t);
  assert.equal(analyze('https://free2z.cash/zcashesp').verdict, 'unknown');
});

test('comprobador: un texto con muchísimos enlaces cabe en un mensaje y lo peligroso sale arriba', () => {
  const r = report(`${Array.from({ length: 150 }, (_, i) => `aaa${i}bbb.com`).join(' ')} zodl-wallet.com`);
  assert.ok(r.length < 4096, String(r.length));
  assert.ok(r.split('\n')[2].startsWith('🚩') || !r.includes('🚩'));
});

test('alerta en la moneda que dices, no en la de tu país', async () => {
  assert.equal(quickIntent('avísame si zcash baja de 700 dólares').currency, 'USD');
  const s = setup();
  await s.tap('tz:mx');
  await s.msg('avísame si zcash baja de 700 dólares');
  assert.match(s.last(), /700\.00 dólares/);
  s.src.rates = { USD: 650, EUR: 600, MXN: 12000, BTC: 0.01 };
  await s.engine.tick(T0 + 60_000);
  assert.ok((await s.db.peekOutbox(9)).some((m) => /ha bajado de/.test(m.text)));
  await s.msg('avísame si zcash baja de 9.000');
  assert.match(s.last(), /9,000 pesos mexicanos/);
});

test('con la fuente caída no se da un precio viejo ni saltan alertas', async () => {
  const s = setup();
  await s.msg('/precio');
  await s.msg('avísame si zcash pasa de 900');
  await s.db.kvSet('px:ZEC', JSON.stringify({ rates: { USD: 950 }, at: T0 }));
  s.src.rates = null;
  s.at(T0 + 3 * 864e5);
  await s.msg('/precio');
  assert.match(s.last(), /no puedo consultar el precio/);
  await s.engine.tick(T0 + 3 * 864e5);
  assert.equal((await s.db.peekOutbox(9)).filter((m) => /ha pasado de/.test(m.text)).length, 0);
});

test('sin país elegido no llega el resumen (sería de madrugada en América); se ofrece en la lección 2', async () => {
  const s = setup();
  await s.msg('/start');
  await s.tap('tz:es', 6);
  await s.tap('l:1');
  assert.ok(s.sent.at(-1).reply_markup.inline_keyboard.flat().some((b) => b.callback_data === 'set:country'));
  await s.engine.tick(T0);
  assert.deepEqual((await s.db.peekOutbox(9)).map((m) => m.chat_id), [6]);
});

test('si dejas a medias una opinión y tocas otra cosa, tu siguiente pregunta no llega al equipo', async () => {
  for (const leave of [(s) => s.tap('l:1'), (s) => s.msg('/precio')]) {
    const s = setup();
    await s.msg('/opinion');
    await leave(s);
    await s.msg('qué es blindar');
    assert.ok(!s.sent.some((m) => m.chat_id === 999));
    assert.equal(s.ai.length, 1);
  }
});

test('el diploma es para quien recorre el curso, no para quien salta a la última', async () => {
  const s = setup();
  await s.msg('/start');
  await s.tap(`l:${LESSONS.length - 1}`);
  assert.ok(!s.sent.some((m) => /Diploma/.test(m.text)));
  for (let i = 1; i < LESSONS.length; i++) await s.tap(`l:${i}`);
  assert.equal(s.sent.filter((m) => /Diploma/.test(m.text)).length, 1);
  await s.msg('/aprende 2.5');
  assert.match(s.last(), /\(2\/10\)/);
});

test('/stats deja fuera al equipo y separa por origen', async () => {
  const s = setup({ EQUIPO_IDS: '50' });
  await s.msg('/start', 50);
  await s.msg('/start giveth');
  await s.tap('l:1');
  await s.msg('/start giveth', 6);
  await s.msg('/stats', 999);
  assert.match(s.last(999), /cuentas fuera: 2[\s\S]*Abrieron el bot 2 [\s\S]*pasaron de la lección 1 1[\s\S]*giveth: 2 · pasaron de la 1: 1/);
});

test('la IA tiene un tope diario entre todos', async () => {
  const s = setup({}, { aiQuestionsTotal: 2 });
  for (const id of [5, 6, 7]) await s.msg('¿qué es un memo cifrado?', id);
  assert.equal(s.ai.length, 2);
  assert.match(s.last(7), /agotado el cupo/);
  s.at(T0 + 864e5);
  await s.msg('¿qué es un memo cifrado?', 7);
  assert.equal(s.ai.length, 3);
});

test('si se cae la red al enviar, el aviso se queda en la cola', async () => {
  const s = setup();
  await s.db.enqueueMany([[5, 'aviso']], T0);
  await drainOutbox({ call: async () => { throw new TypeError('red'); } }, s.db, 5);
  assert.equal((await s.db.peekOutbox(5)).length, 1);
  await drainOutbox({ call: async () => { throw Object.assign(new Error('mal'), { code: 400 }); } }, s.db, 5, 1e6);
  assert.equal((await s.db.peekOutbox(5)).length, 0);
});

test('/equipo: enlace de un solo uso para marcar una cuenta propia; solo lo crea un administrador', async () => {
  const s = setup();
  await s.msg('/start');
  await s.msg('/start', 6);
  await s.msg('/equipo'); // no es administrador: no recibe enlace
  assert.ok(!s.sent.some((m) => /start=equipo_/.test(m.text)));
  await s.msg('/equipo', 999);
  const code = s.last(999).match(/start=(equipo_[0-9a-f]{16})/)[1];
  await s.msg('/start equipo_malo', 6);
  assert.match(s.last(6), /ya no vale/);
  await s.msg(`/start ${code}`);
  assert.match(s.last(), /es del equipo/);
  await s.msg(`/start ${code}`, 6);
  assert.match(s.last(6), /ya no vale/);
  await s.msg('/stats', 999);
  assert.match(s.last(999), /cuentas fuera: 2[\s\S]*Abrieron el bot 1 /);
  assert.equal((await s.db.getUser(5)).source, null);
  await s.msg('/equipo quitar 5', 999);
  await s.msg('/stats', 999);
  assert.match(s.last(999), /cuentas fuera: 1[\s\S]*Abrieron el bot 2 /);
  await s.msg('/equipo', 999);
  const old = s.last(999).match(/start=(equipo_[0-9a-f]{16})/)[1];
  s.at(T0 + 2 * 3600_000);
  await s.msg(`/start ${old}`, 6);
  assert.match(s.last(6), /ya no vale/);
});
