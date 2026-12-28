import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDb } from '../src/db.js';
import { d1Shim } from '../scripts/d1-shim.js';
import { drainOutbox } from '../src/telegram.js';
import { createEngine } from '../src/engine.js';
import { createBot } from '../src/bot.js';
import { loadConfig } from '../src/config.js';
import { quickIntent, parseNumber } from '../src/nlu.js';
import { LESSONS } from '../src/lessons.js';

const T0 = Date.UTC(2026, 9, 15, 6, 50); // 8:50 en Madrid

function setup(opts = {}) {
  const cfg = { ...loadConfig({}), adminIds: [999], ...(opts.cfg || {}) };
  const db = createDb(d1Shim());
  const sent = [];
  const calls = [];
  const api = {
    async call(method, params) {
      calls.push({ method, params });
      if (method === 'sendMessage') { sent.push(params); return { message_id: sent.length }; }
      return true;
    },
  };
  let zec = 1000;
  const data = {
    fetchRates: async (id) => (id === 'ZEC' ? { USD: zec, EUR: zec * 0.9, MXN: zec * 18.5, BTC: zec / 80000 } : { USD: 80000, EUR: 72000, MXN: 1480000 }),
    fetchCandles: async () => Array.from({ length: 80 }, (_, i) => ({ t: T0 - (80 - i) * 3600e3, o: 950, h: 960, l: 940, c: i === 79 ? zec : 950 })),
    fetchMaya: async () => ({ usd: zec * 1.001, depthZec: 2000 }),
    fetchNodes: async () => ({ top: 100, tor: 1, list: [
      { host: 'zec-node.cakewallet.com:443', community: true, uptime: 0.998, behind: 0 },
      { host: 'lwd.ejemplo.xyz:443', community: true, uptime: 0.9, behind: 50 },
    ] }),
    fetchNetwork: async () => ({ height: 3517634, supply: 16985936, pools: { transparent: 11954930, sapling: 475917, orchard: 357805, sprout: 22309, lockbox: 69606, ironwood: 4105365 }, shielded: 4961396, shieldedPct: 0.292 }),
  };
  let now = T0;
  const http = async () => new Response(JSON.stringify({ success: true, url: 'https://quickchart.io/chart/render/z' }));
  const engine = createEngine({ db, cfg, data, log: {} });
  const bot = createBot({ api, db, cfg, clock: () => now, ai: opts.ai ?? null, data, http });
  const msg = (from, text) => bot.handleUpdate({ message: { from: { id: from, first_name: 'Ana', username: `u${from}` }, chat: { id: from, type: 'private' }, text } });
  const tap = (from, data_) => bot.handleUpdate({ callback_query: { id: 'c', from: { id: from }, data: data_ } });
  return {
    db, bot, sent, calls, msg, tap, cfg,
    setZec: (v) => (zec = v),
    at: (t) => (now = t),
    tick: async () => drainOutbox(api, db, 1000 - (await engine.tick(now)), 1e6),
    last: (id) => sent.filter((m) => m.chat_id === id).at(-1)?.text,
    to: (id) => sent.filter((m) => m.chat_id === id),
  };
}

test('el curso tiene sus lecciones y ninguna se pasa de una pantalla', () => {
  assert.ok(LESSONS.length >= 8);
  for (const l of LESSONS) assert.ok(l.text.join('\n').length < 1200, l.title);
});

test('reglas: precio, alertas en lenguaje normal, gráfico, red y números con punto o coma', () => {
  assert.deepEqual(quickIntent('¿cómo está el zcash?'), { intent: 'price', asset: 'ZEC' });
  assert.equal(quickIntent('precio de bitcoin').asset, 'BTC');
  assert.deepEqual(quickIntent('avísame si zcash baja de 900'), { intent: 'alert', asset: 'ZEC', op: '<', price: 900 });
  assert.deepEqual(quickIntent('avísame cuando pase de 1.500'), { intent: 'alert', asset: 'ZEC', op: '>', price: 1500 });
  assert.equal(quickIntent('gráfico').intent, 'chart');
  assert.equal(quickIntent('¿cuánto hay blindado?').intent, 'network');
  assert.equal(quickIntent('¿qué es una clave de visualización?'), null); // a la IA
  assert.equal(parseNumber('21.418'), 21418);
  assert.equal(parseNumber('21,418.5'), 21418.5);
});

test('usuario nuevo de México: instrucciones fijadas, país, precio en pesos, curso, red, alerta que salta, opinión', async () => {
  const fakeAi = { run: async () => ({ response: 'Una clave de visualización deja ver tus movimientos sin poder gastar.' }) };
  const s = setup({ ai: fakeAi });
  await s.tick();
  await s.msg(1, '/start ig');
  assert.ok(s.calls.some((c) => c.method === 'pinChatMessage'));
  // Sin muro del país: directo a la primera lección
  assert.match(s.last(1), /1\. ¿Qué es Zcash\?/);
  assert.ok(!s.to(1).some((m) => /[Dd]esde qué país/.test(m.text || '')));
  await s.msg(1, '💰 Precio');
  assert.match(s.last(1), /dólares/);
  assert.ok(JSON.stringify(s.calls.at(-1)).includes('set:country'));
  await s.tap(1, 'set:country');
  assert.match(s.last(1), /[Dd]esde qué país/);
  await s.tap(1, 'tz:mx');
  assert.match(s.last(1), /Zcash \(ZEC\)[\s\S]*18,500 pesos mexicanos[\s\S]*Maya Protocol/);
  await s.msg(1, '/start');
  assert.match(s.last(1), /Por dónde empiezo/);
  await s.msg(1, '🎓 Aprende Zcash');
  assert.match(s.last(1), /1\. ¿Qué es Zcash\?/);
  await s.tap(1, 'l:1');
  assert.match(s.last(1), /Bitcoin y Zcash/);
  await s.msg(1, '🌐 Red Zcash');
  assert.match(s.last(1), /29\.2 %.*blindados/);
  await s.msg(1, '¿qué es una clave de visualización?');
  assert.match(s.last(1), /clave de visualización[\s\S]*no consejo de inversión/);
  await s.msg(1, 'avísame si zcash baja de 15.000');
  assert.match(s.last(1), /Hecho \(alerta #1\).*15,000 pesos mexicanos/);
  s.setZec(800); // 800 $ = 14.800 pesos
  s.at(T0 + 2 * 60_000);
  await s.tick();
  assert.match(s.last(1), /ha bajado de 15,000 pesos mexicanos/);
  await s.msg(1, '💬 Tu opinión');
  await s.msg(1, 'Más lecciones, porfa');
  assert.match(s.last(999), /Opinión en Zblind.*Más lecciones/s);
  await s.msg(1, '📊 Gráfico');
  assert.ok(s.calls.some((c) => c.method === 'sendPhoto'));
});

test('resumen de la mañana a las 9:00 de cada país, una vez, y se puede apagar', async () => {
  const s = setup();
  await s.msg(2, '/start');
  await s.tap(2, 'tz:es');
  await s.msg(3, '/start');
  await s.tap(3, 'tz:mx');
  await s.tap(3, 'set:daily'); // apaga
  s.at(Date.UTC(2026, 9, 15, 7, 5)); // 9:05 en Madrid
  await s.tick();
  await s.tick();
  assert.equal(s.to(2).filter((m) => /☀️ <b>Zcash hoy/.test(m.text)).length, 1);
  assert.ok(!s.to(3).some((m) => /☀️ <b>Zcash hoy/.test(m.text)));
});

test('una pasada del motor cabe en los límites del plan gratuito', async () => {
  const s = setup();
  let q = 0;
  const raw = d1Shim();
  const counting = { prepare: (sql) => { q++; return raw.prepare(sql); }, batch: raw.batch };
  const db = createDb(counting);
  const engine = createEngine({ db, cfg: s.cfg, data: { fetchRates: async () => ({ USD: 1 }), fetchCandles: async () => [], fetchMaya: async () => ({ usd: 1 }), fetchNetwork: async () => ({}) }, log: {} });
  const used = await engine.tick(T0);
  assert.ok(q <= 20, `consultas D1: ${q}`);
  assert.ok(used <= 10, `peticiones externas: ${used}`);
});

test('reglas: precio en otra moneda, «¿cómo compro?» a la lección 5, «no lo entiendo» y empezar el curso', () => {
  assert.deepEqual(quickIntent('¿y en pesos mexicanos?'), { intent: 'price', asset: 'ZEC', currency: 'MXN', currencyName: 'pesos mexicanos' });
  assert.deepEqual(quickIntent('precio en dólares'), { intent: 'price', asset: 'ZEC', currency: 'USD', currencyName: 'dólares' });
  assert.equal(quickIntent('avísame si baja de 900 euros').intent, 'alert'); // una alerta no es un cambio de moneda
  assert.deepEqual(quickIntent('¿Cómo compro zcash?'), { intent: 'lesson', n: 4 });
  assert.deepEqual(quickIntent('¿dónde puedo conseguir ZEC?'), { intent: 'lesson', n: 4 });
  assert.deepEqual(quickIntent('no entiendo la lección'), { intent: 'simpler' });
  assert.equal(quickIntent('empezar el curso').fromStart, true);
  assert.equal(quickIntent('curso').fromStart, false);
});

test('¿Es esto una copia?: oficial, imitaciones, señales de estafa y sello', async () => {
  const { analyze, report } = await import('../src/copias.js');
  assert.equal(analyze('https://zodl.com/download').verdict, 'ok');
  assert.equal(analyze('mira www.z.cash/ecosystem').verdict, 'ok');
  assert.equal(analyze('@ZblindBot').verdict, 'ok');
  assert.equal(analyze('https://zcashesp.com/blog').verdict, 'ok');
  assert.equal(analyze('@zcashespchat').verdict, 'ok');
  for (const fake of ['https://zodl-wallet.com', 'zodI.com', 'https://z-cash.org/airdrop', 'zashi-app.net', 'https://zcash-wallet.io']) {
    assert.equal(analyze(fake).verdict, 'red', fake);
  }
  for (const fake of ['@Zcash_Support', '@ZblindBot_oficial', '@zblindbott']) assert.equal(analyze(fake).verdict, 'red', fake);
  assert.equal(analyze('Hola, soy del soporte de Zodl. Para sincronizar tu cartera mándame tus 24 palabras').verdict, 'red');
  assert.match(report('Hola, soy del soporte de Zodl, mándame tus 24 palabras'), /nombre de <b>Zodl<\/b>[\s\S]*zodl\.com/);
  assert.equal(analyze('Envía 1 ZEC y te devolvemos el doble').verdict, 'red');
  assert.equal(analyze('https://ejemplo-tienda.com').verdict, 'unknown');
  assert.equal(analyze('hola qué tal').verdict, 'empty');
  assert.equal(analyze('zodl').verdict, 'info');
  assert.match(report('zodl'), /zodl\.com/);
  assert.match(report('https://zodl-wallet.com'), /no es su web oficial[\s\S]*@ZblindBot/);
  assert.match(analyze('u1' + 'q'.repeat(100)).lines.join(), /unificada/);
});

test('recorrido: la lección siguiente llega en el resumen, /aprende sigue por ahí y /stats lo cuenta', async () => {
  const s = setup();
  await s.msg(2, '/start');
  await s.tap(2, 'tz:es');
  await s.tap(2, 'l:1');
  s.at(Date.UTC(2026, 9, 15, 7, 5));
  await s.tick();
  assert.match(s.last(2), /Te toca: <b>3\./);
  await s.msg(2, '/aprende');
  assert.match(s.last(2), /\(3\//);
  for (let i = 3; i < LESSONS.length; i++) await s.tap(2, `l:${i}`);
  s.at(Date.UTC(2026, 9, 16, 7, 5));
  await s.msg(2, 'hola');
  await s.tick();
  assert.doesNotMatch(s.last(2), /Te toca/);
  await s.msg(999, '/stats');
  assert.match(s.last(999), /pasaron de la lección 1 1 · acabaron 1/);
  assert.match(s.last(999), /Volvieron otro día 1/);
});

test('nodos de la comunidad: botón, texto libre y comando; el teclado deja lo demás en el menú', async () => {
  const s = setup();
  await s.msg(4, '/start');
  const kb = s.sent.find((m) => m.reply_markup?.keyboard)?.reply_markup.keyboard.flat().map((b) => b.text ?? b);
  assert.ok(kb.includes('🛰️ Nodos') && kb.includes('🛡️ Red Zcash'));
  assert.ok(!kb.includes('⚙️ Ajustes'));
  await s.msg(4, '🛰️ Nodos');
  assert.match(s.last(4), /5\. <code>zec-node\.cakewallet\.com:443<\/code> · Cake Wallet/);
  assert.match(s.last(4), /comprobados el/);
  await s.msg(4, '¿qué nodos hay?');
  assert.match(s.last(4), /Nodos públicos/);
  await s.msg(4, '🔔 Mis alertas');
  assert.doesNotMatch(s.last(4), /Nodos públicos/, 'los botones antiguos siguen funcionando');
});

test('contenido de la comunidad: comando, texto libre y botón; «nodos de la comunidad» sigue yendo a nodos', async () => {
  const s = setup();
  await s.msg(7, '/start');
  await s.msg(7, '/comunidad');
  assert.match(s.last(7), /Zcash en Español/);
  const urls = s.sent.at(-1).reply_markup.inline_keyboard.flat().map((b) => b.url);
  assert.ok(urls.includes('https://zcashesp.com/blog/') && urls.includes('https://www.youtube.com/@zcashesp'));
  await s.msg(7, '¿hay vídeos en youtube para aprender más?');
  assert.match(s.last(7), /Sigue aprendiendo con la comunidad/);
  await s.msg(7, 'los nodos de la comunidad');
  assert.match(s.last(7), /Nodos públicos/);
  await s.tap(7, 'x:comunidad');
  assert.match(s.last(7), /Zcash en Español/);
});

test('lección extra de dólares digitales: comando, texto libre y botones', async () => {
  const s = setup();
  await s.msg(8, '/start');
  await s.msg(8, '/dolares');
  assert.match(s.last(8), /dólares digitales/);
  assert.match(s.last(8), /No sueltes nada hasta ver el dinero/);
  await s.msg(8, '¿es mejor tener usdt o zcash?');
  assert.match(s.last(8), /Lección extra: dólares digitales/);
  await s.msg(8, 'como compro zcash en venezuela');
  assert.match(s.last(8), /Cómo conseguir ZEC/);
  assert.ok(s.sent.at(-1).reply_markup.inline_keyboard.flat().some((b) => b.callback_data === 'dd:0'));
  await s.tap(8, 'dd:0');
  assert.match(s.last(8), /compra entre particulares/);
});

test('el botón de copias espera lo que pegues y luego responde; la lección extra existe', async () => {
  const s = setup();
  await s.msg(1, '/start');
  await s.msg(1, '🔎 ¿Es esto una copia?');
  assert.match(s.last(1), /Pégame lo que te parezca sospechoso/);
  await s.msg(1, 'no sé');
  assert.match(s.last(1), /No he encontrado/);
  await s.msg(1, 'me escribió @Zcash_Help pidiendo mi frase de recuperación');
  assert.match(s.last(1), /Cuidado/);
  await s.msg(1, 'https://zodl.com');
  assert.match(s.last(1), /web oficial de la cartera Zodl/);
  await s.tap(1, 'cf:0');
  assert.match(s.last(1), /cómo detectar copias falsas[\s\S]*Nadie de verdad te escribe primero/);
});

test('lecciones: botón de duda en todas; al final, guía de privacidad y opinión', async () => {
  const { lessonButtons } = await import('../src/render.js');
  const flat = (i) => lessonButtons(i).reply_markup.inline_keyboard.flat().map((b) => b.callback_data);
  assert.ok(flat(0).includes('x:duda'));
  assert.ok(!flat(0).includes('set:feedback'));
  const last = flat(LESSONS.length - 1);
  assert.ok(last.includes('x:privacy') && last.includes('set:feedback') && last.includes('x:duda'));
  const s = setup();
  await s.msg(1, '/start');
  await s.tap(1, 'x:duda');
  assert.match(s.last(1), /Escríbeme tu duda/);
});

test('donaciones: botón en el inicio y /donar con dirección blindada, con o sin clave de visualización', async () => {
  const ADDR = 'u1ntftklzh058vctx5lujjq43qj74nvx6awyxfgxfwwssftmtghafgkg8mcm54z5txkkw05pv74r2vtt6uke8gv0q6qkc7yl4a7rczalfc85yahz9k7jvs0tp82ducu5gsexznz5x7vg0vqrknmmrsfg3evsnmkzpy6h83zj4qs5u27xrf';
  const off = setup();
  await off.msg(1, '/donar');
  assert.match(off.last(1), /no recoge donaciones/);
  assert.ok(!off.bot.commands.some((c) => c.command === 'donar'));

  const on = setup({ cfg: { donateAddress: ADDR, donateZecfund: 'https://zecfund.me/f/zblind-learn-zcash-in-spanish-free-and-ad-free', donateGiveth: 'https://giveth.io/project/zblind-learn-zcash-in-spanish' } });
  await on.msg(2, '/start');
  await on.msg(2, 'hola');
  const kb = on.to(2).flatMap((m) => m.reply_markup?.inline_keyboard ?? []).flat();
  assert.ok(kb.some((b) => b.callback_data === 'x:donar'));
  assert.ok(kb.some((b) => b.url === 'https://t.me/zcashespchat'));
  await on.tap(2, 'x:donar');
  assert.ok(on.last(2).includes(ADDR));
  assert.match(on.last(2), /privada/);
  assert.match(on.last(2), /giveth\.io\/project\/zblind/);
  assert.match(on.last(2), /zecfund\.me\/f\/zblind/);
  assert.ok(on.bot.commands.some((c) => c.command === 'donar'));
  await on.msg(2, '💛 Donar');
  assert.ok(on.last(2).includes(ADDR));
  assert.equal(quickIntent('💬 Comunidad').intent, 'community');
});

test('donaciones: el aviso de alerta pide apoyo como mucho una vez al mes, y la última lección lleva el botón', async () => {
  const ADDR = 'u1ntftklzh058vctx5lujjq43qj74nvx6awyxfgxfwwssftmtghafgkg8mcm54z5txkkw05pv74r2vtt6uke8gv0q6qkc7yl4a7rczalfc85yahz9k7jvs0tp82ducu5gsexznz5x7vg0vqrknmmrsfg3evsnmkzpy6h83zj4qs5u27xrf';
  const s = setup({ cfg: { donateAddress: ADDR } });
  await s.tick();
  await s.msg(4, '/start');
  await s.tap(4, 'tz:es');
  await s.msg(4, 'avísame si zcash pasa de 1.100');
  s.setZec(1300);
  s.at(T0 + 2 * 60_000);
  await s.tick();
  await s.msg(4, 'avísame si zcash pasa de 1.400');
  s.setZec(1700);
  s.at(T0 + 4 * 60_000);
  await s.tick();
  const hits = s.to(4).filter((m) => /ha pasado de/.test(m.text));
  assert.equal(hits.length, 2);
  assert.equal(hits.filter((m) => /\/donar/.test(m.text)).length, 1); // dos avisos el mismo mes: una sola petición
  await s.tap(4, `l:${LESSONS.length - 1}`);
  const kb = s.to(4).findLast((m) => m.text.includes(LESSONS.at(-1).title)).reply_markup.inline_keyboard.flat();
  assert.ok(kb.some((b) => b.callback_data === 'x:donar'));
  // Sin dirección de donaciones, ni línea ni botón
  const off = setup();
  await off.tick();
  await off.msg(5, '/start');
  await off.tap(5, 'tz:es');
  await off.msg(5, 'avísame si zcash pasa de 1.100');
  off.setZec(1300);
  off.at(T0 + 2 * 60_000);
  await off.tick();
  assert.ok(off.to(5).some((m) => /ha pasado de/.test(m.text)));
  assert.ok(!off.to(5).some((m) => /\/donar/.test(m.text)));
});

test('pódcast: t.me/ZblindBot?start=podcast saluda, guarda el origen y abre la primera lección', async () => {
  const s = setup();
  await s.tick();
  await s.msg(21, '/start podcast');
  const texts = s.to(21).map((m) => m.text || '');
  assert.ok(texts.some((t) => /pódcast de Zcash en Español/.test(t)));
  assert.match(s.last(21), /1\. ¿Qué es Zcash\?/);
  await s.msg(21, '/start podcast');
  assert.equal(s.to(21).filter((m) => /pódcast de Zcash/.test(m.text || '')).length, 1); // el saludo, solo la primera vez
});

test('diploma una sola vez al acabar, botón para pasar el curso y /start amigo cuenta el origen', async () => {
  const s = setup();
  await s.msg(7, '/start');
  for (let i = 1; i < LESSONS.length; i++) await s.tap(7, `l:${i}`);
  assert.match(s.last(7), /Diploma Zblind[\s\S]*Ana<\/b> ha completado/);
  const url = s.to(7).at(-1).reply_markup.inline_keyboard.flat()[0].url;
  assert.match(url, /^https:\/\/t\.me\/share\/url\?url=https%3A%2F%2Ft\.me%2FZblindBot%3Fstart%3Damigo/);
  const before = s.to(7).filter((m) => /Diploma/.test(m.text)).length;
  await s.tap(7, `l:${LESSONS.length - 1}`); // volver a la última no repite el diploma
  assert.equal(s.to(7).filter((m) => /Diploma/.test(m.text)).length, before);
  await s.msg(7, '/invitar');
  assert.match(s.last(7), /Pásale el curso/);
  await s.msg(8, '/start amigo');
  assert.match(s.to(8)[0].text, /te ha pasado Zblind/);
  assert.match(s.to(8).at(-1).text, /1\. ¿Qué es Zcash\?/);
  assert.equal((await s.db.sources(LESSONS.length)).find((r) => r.source === 'amigo')?.n, 1);
});

test('el saludo del pódcast va antes de las instrucciones y «no lo entiendo» explica la lección que estás viendo', async () => {
  const s = setup({ ai: { run: async (_m, p) => ({ response: `fácil: ${JSON.stringify(p).includes('Privacidad no es esconder') ? 'L3' : 'otra'}` }) } });
  await s.msg(9, '/start podcast');
  assert.match(s.to(9)[0].text, /pódcast de Zcash en Español/);
  await s.tap(9, 'l:4');
  await s.tap(9, 'l:2');
  await s.msg(9, 'no lo entiendo');
  assert.match(s.last(9), /Privacidad no es esconder[\s\S]*L3/);
});

test('comprobador: timo de la «migración cuántica» en rojo; la noticia oficial no; Sapling avisa de que ya no recibe', async () => {
  const { analyze, report } = await import('../src/copias.js');
  for (const scam of [
    'Hola, soy de Zodl. Por la NU8 tu ZEC está en riesgo. Envía tus fondos a esta dirección segura: u1abc',
    'URGENTE: migra tus ZEC a nuestra nueva wallet cuántica antes del viernes',
    'Quantum alert! Send your ZEC to this secure address to stay safe after Bonsai',
  ]) assert.equal(analyze(scam).verdict, 'red', scam);
  assert.match(report('Por la NU8 envía tus ZEC a esta dirección segura'), /ordenadores cuánticos/);
  assert.notEqual(analyze('NU8 is live. Funds get the new protection once you move them to a post-quantum address.').verdict, 'red');
  assert.notEqual(analyze('Hoy se activó NU8 con Bonsai, firmas resistentes a ordenadores cuánticos').verdict, 'red');
  assert.match(report('zs1' + 'q'.repeat(75)), /ya no admite fondos nuevos/);
});

test('lección extra de ordenadores cuánticos: comando, texto libre, índice y botón en Ironwood', async () => {
  const { quickIntent } = await import('../src/nlu.js');
  assert.equal(quickIntent('¿y los ordenadores cuánticos?').intent, 'quantum');
  assert.equal(quickIntent('zcash es postcuántico?').intent, 'quantum');
  const s = setup();
  await s.msg(11, '/cuantica');
  assert.match(s.last(11), /ordenadores cuánticos[\s\S]*NU8[\s\S]*Bonsai[\s\S]*voluntario[\s\S]*transparentes[\s\S]*Sapling[\s\S]*Epoch[\s\S]*Ironwood[\s\S]*migración cuántica[\s\S]*motivo de alarma/);
  assert.doesNotMatch(s.last(11), /aún no están cerradas/);
  assert.match(s.last(11), /propuesta[\s\S]*12 de enero de 2027[\s\S]*adelantar la pausa[\s\S]*quedan parados/);
  assert.ok(s.last(11).length < 4096, 'cabe en un mensaje de Telegram');
  assert.equal(quickIntent('qué es bonsai').intent, 'quantum');
  assert.equal(quickIntent('qué hago con la NU8').intent, 'quantum');
  assert.match(s.last(11), /free2z\.cash\/zcashesp\/la-transicion-de-zcash/);
  await s.tap(11, 'l:7');
  assert.ok(s.to(11).at(-1).reply_markup.inline_keyboard.flat().some((b) => b.callback_data === 'qc:0'));
  await s.tap(11, 'qc:0');
  assert.match(s.last(11), /Lección extra: Zcash y los ordenadores cuánticos/);
  await s.tap(11, 'l:idx');
  assert.ok(s.to(11).at(-1).reply_markup.inline_keyboard.flat().some((b) => b.callback_data === 'qc:0'));
});

test('todos los botones del teclado están en BUTTONS (salen del modo copia)', async () => {
  const R = await import('../src/render.js');
  for (const row of R.KEYBOARD.reply_markup.keyboard) for (const { text } of row) assert.ok(R.BUTTONS[text], text);
});

test('precio con faltas o por país: nunca va a la IA', () => {
  for (const [t, cur] of [['precio en bolibares', 'VES'], ['precio en Venezuela', 'VES'], ['dame el precio en bolívares', 'VES'], ['precio en México', 'MXN'], ['me pasas el precio en soles?', 'PEN']]) {
    const it = quickIntent(t);
    assert.equal(it?.intent, 'price', t);
    assert.equal(it.currency, cur, t);
  }
  assert.equal(quickIntent('precio en pesos').intent, 'price');
  assert.equal(quickIntent('por qué baja el precio'), null);
});

test('«precio en pesos» desde España da pesos mexicanos', async () => {
  const s = setup();
  await s.msg(77, '/start');
  await s.msg(77, 'precio en pesos');
  assert.match(s.last(77), /pesos mexicanos/);
});

test('nodos: diez, sin repetidos y con puerto', async () => {
  const R = await import('../src/render.js');
  assert.equal(R.NODES.length, 10);
  assert.equal(new Set(R.NODES.map(([h]) => h)).size, 10);
  for (const [h] of R.NODES) assert.match(h, /^[a-z0-9.-]+:\d+$/);
});
