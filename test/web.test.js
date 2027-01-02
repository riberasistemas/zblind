import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { construye, aHtml, WEB } from '../scripts/web.js';
import { LESSONS } from '../src/lessons.js';
import { DE_CHAT, limpiaAviso } from '../web/textos.js';
import { analyze } from '../src/copias.js';
import * as region from '../src/region.js';

const dir = mkdtempSync(join(tmpdir(), 'zblind-web-'));
const { paginas } = construye(dir);
const html = (r) => readFileSync(join(dir, r, 'index.html'), 'utf8');
test.after(() => rmSync(dir, { recursive: true, force: true }));

test('web: una página por lección, y el curso se lee sin JavaScript', () => {
  assert.equal(paginas.filter((r) => /^curso\/\d+-/.test(r)).length, LESSONS.length);
  for (const l of LESSONS) assert.ok(paginas.some((r) => html(r).includes(`<h1>${l.title.replace(/^\d+\.\s*/, '')}</h1>`)), l.title);
});

test('web: ningún enlace interno roto', () => {
  for (const r of paginas) for (const [, h] of html(r).matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https:|#)/.test(h)) continue;
    const f = join(dir, r, h);
    assert.ok(existsSync(h.endsWith('/') ? join(f, 'index.html') : f), `${r || 'portada'} → ${h}`);
  }
});

test('web: el mapa lista cada página con su dirección principal, y robots.txt lo señala', () => {
  const mapa = [...readFileSync(join(dir, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(mapa, paginas.map((r) => html(r).match(/rel="canonical" href="([^"]+)"/)[1]));
  assert.equal(new Set(mapa).size, mapa.length);
  assert.match(readFileSync(join(dir, 'robots.txt'), 'utf8'), new RegExp(`^Sitemap: ${WEB}sitemap.xml$`, 'm'));
});

test('web: cada página tiene título y descripción propios, y la de error no sale en buscadores', () => {
  const de = (r, re) => html(r).match(re)[1];
  for (const re of [/<title>([^<]+)</, /name="description" content="([^"]+)"/]) assert.equal(new Set(paginas.map((r) => de(r, re))).size, paginas.length);
  for (const r of paginas) { const n = de(r, /name="description" content="([^"]+)"/).length; assert.ok(n >= 90 && n <= 160, `${r || 'portada'}: ${n}`); }
  const error = readFileSync(join(dir, '404.html'), 'utf8');
  assert.match(error, /name="robots" content="noindex"/);
  assert.doesNotMatch(error, /rel="canonical"/);
});

test('web: no presume de código abierto ni de licencia; basta el enlace del pie', () => {
  for (const r of paginas) assert.doesNotMatch(html(r), /código abierto|licencia (BSD|MIT)/i, r || 'portada');
  assert.match(html(''), /github\.com\/riberasistemas\/zblind">Código en GitHub/);
});

test('web: la imagen de vista previa existe', () => {
  const img = html('').match(/og:image" content="([^"]+)"/)[1];
  assert.ok(img.startsWith(WEB) && existsSync(join(dir, img.slice(WEB.length))), img);
});

test('web: sin frases de chat, emojis ni huecos sin rellenar', () => {
  for (const r of paginas) {
    const cuerpo = html(r);
    assert.doesNotMatch(cuerpo, DE_CHAT, r);
    assert.doesNotMatch(cuerpo, /\{\{|undefined|\p{Extended_Pictographic}/u, r);
  }
});

test('web: nada se carga de otros sitios y los estilos o scripts en línea están prohibidos', () => {
  for (const r of paginas) {
    assert.match(html(r), /default-src 'none'; script-src 'self'; style-src 'self'/);
    // La dirección principal no carga nada: solo la leen los buscadores
    const principal = `<link rel="canonical" href="${WEB}${r ? `${r.replace(/\/$/, '')}/` : ''}">`;
    assert.ok(html(r).includes(principal), r);
    assert.doesNotMatch(html(r).replace(principal, ''), /<script(?![^>]*src=)|\sstyle="|(?:src|<link[^>]*href)="https?:/);
  }
});

test('web: los módulos del navegador están completos y no usan piezas de servidor', async () => {
  for (const f of ['app.js', 'textos.js', ...readdirSync(join(dir, 'src')).map((x) => `src/${x}`)]) {
    const t = readFileSync(join(dir, f), 'utf8');
    for (const [, m] of t.matchAll(/from '([^']+)'/g)) assert.ok(m.startsWith('.') && existsSync(join(dir, dirname(f), m)), `${f} → ${m}`);
  }
  const web = await import(join(dir, 'src/region.js'));
  assert.deepEqual(Object.keys(web).sort(), Object.keys(region).sort());
});

test('web: el modo sin conexión guarda archivos que existen', () => {
  const rutas = JSON.parse(readFileSync(join(dir, 'sw.js'), 'utf8').match(/R=(\[.*?\]);/)[1]);
  for (const r of rutas) assert.ok(existsSync(join(dir, r)), r);
  for (const r of paginas) assert.ok(rutas.includes(r || './'), r);
});

test('web: las líneas de una lección pasan a listas, pasos y subtítulos', () => {
  assert.equal(aHtml(['<b>Título</b>', '• uno', '• dos', '', '1. a', '2. b', 'fin']).replace(/\n/g, ''), '<h2>Título</h2><ul><li>uno</li><li>dos</li></ul><ol><li>a</li><li>b</li></ol><p>fin</p>');
});

test('web: su propia dirección es oficial y las imitaciones no', () => {
  for (const t of [WEB, 'https://www.zblind.org']) assert.equal(analyze(t).verdict, 'ok', t);
  for (const t of ['https://zblind-riberasistemas.com', 'https://zblind.riberasistemas.com.premios.xyz', 'https://zblind.org.premios.xyz', 'https://zblind.com', 'https://zbIind.org']) assert.equal(analyze(t).verdict, 'red', t);
});

test('web: el comprobador no habla como si fuera el bot', () => {
  for (const t of ['zblind', 'https://zec.rocks', 'soy del soporte de zodl, manda tu frase']) for (const l of analyze(t).lines) assert.doesNotMatch(limpiaAviso(l), /soy yo|\/nodos|te mando/);
});
