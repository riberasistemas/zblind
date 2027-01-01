// Dibujos de la web de Zblind, hechos con bloques en perspectiva y las ondas de puntos en el dorado de Zcash.
// Regla única: lo que se ve es una partícula en un bloque abierto; lo blindado, un bloque cerrado con ondas.

const r1 = (n) => Math.round(n * 10) / 10;
const U = 50; // lado de un bloque de 1×1×1, en píxeles del dibujo

const ORO = '#f3b724'; // el de la web y el logo oficiales de Zcash
const TINTA = '#0c0c0e';

/** Campo de puntos: una onda que se curva; donde es más fuerte, el punto es mayor. Encaja consigo mismo por los cuatro lados. */
function ondas(W, H, paso, max, color) {
  const f = 2 * Math.PI, out = [];
  for (let y = paso / 2; y < H; y += paso) for (let x = paso / 2; x < W; x += paso) {
    const [u, v] = [x / W, y / H];
    const a = Math.sin(f * (u + v) + 0.9 * Math.sin(f * (u - v)));
    const g = r1(max * (0.1 + 0.9 * (0.5 + 0.5 * a) ** 1.3));
    out.push(`M${r1(x - g)} ${r1(y)}a${g} ${g} 0 1 0 ${r1(2 * g)} 0a${g} ${g} 0 1 0 ${r1(-2 * g)} 0`);
  }
  return `<path d="${out.join('')}" fill="${color}"/>`;
}
/** Archivo de fondo para las tapas y las cenefas. */
export const ONDAS = (() => {
  // Dos ondas superpuestas, de borde a borde: el punto crece cuanto más cerca pasa una de ellas
  const [W, H, paso, f] = [360, 60, 5, 2 * Math.PI], out = [];
  for (let y = paso / 2; y < H; y += paso) for (let x = paso / 2; x < W; x += paso) {
    const cerca = (n, fase, peso) => peso * Math.exp(-(((y / H - 0.5 - 0.33 * Math.sin(f * n * x / W + fase)) / 0.13) ** 2));
    const g = r1(0.45 + 1.95 * Math.min(1, cerca(2, 0, 1) + cerca(3, 1.4, 0.6)));
    out.push(`M${r1(x - g)} ${y}a${g} ${g} 0 1 0 ${r1(2 * g)} 0a${g} ${g} 0 1 0 ${r1(-2 * g)} 0`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="${out.join('')}" fill="${ORO}"/></svg>`;
})();
/** Va una vez en cada página: las tres caras de un bloque blindado. */
export const DEFS = `<svg class="defs" width="0" height="0" aria-hidden="true"><defs>${[['zt', '1 .5 -1 .5', '#2b2410', '#ffd66b'], ['zi', '1 .5 0 1', '#1a1710', ORO], ['zd', '1 -.5 0 1', '#100f0c', '#b98a17']]
  .map(([id, m, a, b]) => `<pattern id="${id}" width="80" height="80" patternUnits="userSpaceOnUse" patternTransform="matrix(${m} 0 0)"><rect width="80" height="80" fill="${a}"/>${ondas(80, 80, 80 / 12, 3.2, b)}</pattern>`).join('')}</defs></svg>`;

const COLOR = {
  onda: ['url(#zt)', 'url(#zi)', 'url(#zd)'],
  oro: ['#ffd66b', ORO, '#a87c10'],
  gris: ['#dfe2e8', '#9599a4', '#565a65'],
  negro: ['#3a3c45', '#26282e', '#1b1c21'],
  rojo: ['#f08a74', '#c8402c', '#7d1d12'],
};

/** Lienzo: recuerda hasta dónde llega lo dibujado para encuadrarlo solo. */
function lienzo() {
  const X = [], Y = [], out = [];
  const p = (x, y, z) => { const q = [r1((x - y) * U), r1(((x + y) / 2 - z) * U)]; X.push(q[0]); Y.push(q[1]); return q; };
  const poli = (pts, att) => out.push(`<path d="M${pts.map((a) => p(...a).join(' ')).join('L')}Z" ${att}/>`);
  const o = {
    /** Bloque con esquina en (x,y,z) y medidas w×d×h. Se pintan de atrás adelante, en el orden en que se piden. */
    bloque(x, y, z, w, d, h, tipo) {
      const [a, b, c, e] = [x + w, y + d, z + h, z];
      if (tipo === 'hueco') {
        const l = 'fill="none" stroke="#a9adb8" stroke-width="1.6" stroke-linejoin="round"';
        poli([[x, y, e], [a, y, e], [a, b, e], [x, b, e]], l); poli([[x, y, c], [a, y, c], [a, b, c], [x, b, c]], l);
        for (const [i, j] of [[x, y], [a, y], [a, b], [x, b]]) o.linea([[i, j, e], [i, j, c]], '#a9adb8', 1.6);
        return o;
      }
      const s = `stroke="${tipo === 'onda' ? ORO : TINTA}" stroke-width="1.6" stroke-linejoin="round"`;
      const [t, i, r] = COLOR[tipo];
      poli([[x, b, c], [a, b, c], [a, b, e], [x, b, e]], `fill="${i}" ${s}`);
      poli([[a, b, c], [a, y, c], [a, y, e], [a, b, e]], `fill="${r}" ${s}`);
      poli([[x, y, c], [a, y, c], [a, b, c], [x, b, c]], `fill="${t}" ${s}`);
      return o;
    },
    linea(pts, color = '#5c5f68', g = 2, extra = '') { out.push(`<path d="M${pts.map((a) => p(...a).join(' ')).join('L')}" fill="none" stroke="${color}" stroke-width="${g}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`); return o; },
    /** Onda que va de x1 a x2, a la altura z. */
    onda(x1, x2, y, z, n, alto) { const q = []; for (let k = 0; k <= n * 12; k++) { const v = k / (n * 12); q.push([x1 + (x2 - x1) * v, y, z + alto * Math.sin(2 * Math.PI * n * v)]); } return o.linea(q, ORO, 3); },
    /** Dibuja algo pegado a una cara: i = izquierda, d = derecha, t = suelo o tapa. El origen es el centro. */
    cara(c, x, y, z, svg) {
      const [a, b] = p(x, y, z);
      if (c === 't') { p(x - 1, y, z); p(x + 1.5, y, z); }
      out.push(`<g transform="matrix(${{ i: '1 .5 0 1', d: '1 -.5 0 1', t: '1 .5 -1 .5' }[c]} ${a} ${b})">${svg}</g>`);
      return o;
    },
    /** Las letras oscuras van sobre una placa lisa, como el disco que lleva el logo bajo la Z. */
    letra(c, x, y, z, t, color = '#0c0c0e', n = 26) { const w = String(t).length * n * 0.6 + n * 0.5; return o.cara(c, x, y, z, `${color === '#0c0c0e' ? `<rect x="${r1(-w / 2)}" y="${r1(-n * 0.66)}" width="${r1(w)}" height="${r1(n * 1.32)}" rx="3" fill="#f3b724"/>` : ''}`.concat(`<text y="${r1(n * 0.36)}" font-size="${n}" text-anchor="middle" fill="${color}">${t}</text>`)); },
    suelto(svg) { out.push(svg); return o; },
    fin(clase = 'dibujo', titulo = '') {
      const m = 8, x = Math.min(...X) - m, y = Math.min(...Y) - m;
      return `<svg class="${clase}" viewBox="${r1(x)} ${r1(y)} ${r1(Math.max(...X) - x + m)} ${r1(Math.max(...Y) - y + m)}" ${titulo ? `role="img" aria-label="${titulo}"` : 'aria-hidden="true"'}>${out.join('')}</svg>`;
    },
  };
  return o;
}

const flecha = (l, x, y, z, color = ORO) => l.cara('t', x, y, z, `<path d="M-9 -9L2 0L-9 9" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`);

/** Un dibujo por lección, en el mismo orden que el curso. */
export const LECCION = [
  () => { // 1. Dinero digital en una cadena; uno de los bloques es privado
    const l = lienzo();
    for (let i = 0; i < 5; i++) {
      if (i) l.linea([[i * 1.8 - 0.8, 0.5, 0.5], [i * 1.8, 0.5, 0.5]], '#5c5f68', 4);
      if (i === 3) l.bloque(i * 1.8, 0, 0, 1, 1, 1, 'onda'); else { l.bloque(i * 1.8 + 0.3, 0.3, 0, 0.4, 0.4, 0.4, 'gris'); l.bloque(i * 1.8, 0, 0, 1, 1, 1, 'hueco'); }
    }
    return l.fin();
  },
  () => { // 2. Transparente y blindado, lado a lado
    const l = lienzo();
    l.bloque(0.35, 0.35, 0, 0.5, 0.5, 0.9, 'gris').bloque(1, 1, 0, 0.5, 0.5, 0.5, 'gris').bloque(0, 0, 0, 1.8, 1.8, 1.8, 'hueco');
    l.bloque(2.6, -2.6, 0, 1.8, 1.8, 1.8, 'onda').letra('i', 3.5, -0.8, 0.9, 'u1', '#0c0c0e', 40);
    return l.letra('i', 0.35, 1.8, 0.35, 't', '#fff', 34).fin();
  },
  () => { // 3. Un sobre cerrado
    const l = lienzo();
    l.bloque(0, 0, 0, 3.4, 2.3, 0.28, 'oro').linea([[0, 0, 0.28], [1.7, 1.35, 0.28], [3.4, 0, 0.28]], '#0c0c0e', 3);
    return l.cara('t', 1.7, 1.3, 0.28, '<circle r="17" fill="#0c0c0e"/><path d="M-7 0L-2 6L8 -6" fill="none" stroke="#f3b724" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>').fin();
  },
  () => { // 4. La caja y la llave
    const l = lienzo();
    l.bloque(0, 0, 0, 1.9, 1.9, 1.9, 'onda').cara('i', 0.95, 1.9, 1, '<circle r="33" fill="#f3b724"/><circle cy="-8" r="13" fill="#0c0c0e"/><path d="M-6 0L-11 26H11L6 0Z" fill="#0c0c0e"/>');
    return l.linea([[0.3, 3.1, 0], [3.1, 3.1, 0]], '#0c0c0e', 1).cara('t', 1.1, 3, 0, '<g fill="none" stroke="#dfe2e8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><circle cx="-30" r="17"/><path d="M-12 0H76M52 0V20M72 0V20"/></g>').fin();
  },
  () => { // 5. De la plataforma a una dirección t, y de ahí a la blindada
    const l = lienzo();
    l.bloque(0, 0, 0, 1.3, 1.3, 1.9, 'negro');
    for (const z of [1.3, 0.8, 0.3]) for (const x of [0.2, 0.75]) l.cara('i', x + 0.18, 1.3, z + 0.12, '<rect x="-9" y="-8" width="18" height="16" fill="#9599a4"/>');
    l.linea([[1.5, 0.65, 0], [2.5, 0.65, 0]], ORO, 4); flecha(l, 2.5, 0.65, 0);
    l.bloque(3.5, 0.4, 0, 0.5, 0.5, 0.9, 'gris').bloque(3.1, 0, 0, 1.3, 1.3, 1.3, 'hueco').letra('i', 3.4, 1.3, 0.3, 't', '#fff', 30);
    l.linea([[4.6, 0.65, 0], [5.6, 0.65, 0]], ORO, 4); flecha(l, 5.6, 0.65, 0);
    return l.bloque(6.2, 0, 0, 1.3, 1.3, 1.3, 'onda').letra('i', 6.85, 1.3, 0.65, 'u1', '#0c0c0e', 32).fin();
  },
  () => { // 6. Dos blindadas unidas por un paso cubierto
    const l = lienzo();
    l.bloque(0, 0, 0, 1.5, 1.5, 1.5, 'onda').onda(1.5, 4.4, 0.75, 0.75, 3, 0.32).bloque(4.4, 0, 0, 1.5, 1.5, 1.5, 'onda');
    return l.letra('i', 0.75, 1.5, 0.75, 'u1', '#0c0c0e', 32).letra('i', 5.15, 1.5, 0.75, 'u1', '#0c0c0e', 32).fin();
  },
  () => { // 7. Muchos ordenadores, ninguno en el centro
    const l = lienzo(), A = [[1, 0, 2, 1], [0, 2, 1, 0], [2, 1, 0, 2]];
    for (let j = 0; j < 3; j++) l.linea([[0.4, j * 1.6 + 0.4, 0], [5.2, j * 1.6 + 0.4, 0]]);
    for (let i = 0; i < 4; i++) l.linea([[i * 1.6 + 0.4, 0.4, 0], [i * 1.6 + 0.4, 3.6, 0]]);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) l.bloque(i * 1.6, j * 1.6, 0, 0.8, 0.8, 0.45 + A[j][i] * 0.28, A[j][i] === 2 ? 'onda' : 'gris');
    return l.fin();
  },
  () => { // 8. Del fondo viejo al nuevo
    const l = lienzo();
    l.bloque(0, 0, 0, 1.9, 1.9, 0.7, 'negro').letra('i', 0.95, 1.9, 0.35, 'Orchard', '#d3d4da', 17);
    l.bloque(0.7, 0.7, 1.1, 0.5, 0.5, 0.5, 'onda').bloque(2.1, 0.7, 1.9, 0.5, 0.5, 0.5, 'onda');
    return l.bloque(3.2, 0, 0, 2.2, 2.2, 1.7, 'onda').letra('i', 4.3, 2.2, 0.85, 'Ironwood', '#0c0c0e', 21).fin();
  },
  () => { // 9. Torre que se tambalea
    const l = lienzo();
    l.bloque(0, 0, 0, 1.2, 1.2, 0.8, 'gris').bloque(0.22, 0, 0.8, 1.2, 1.2, 0.8, 'gris').bloque(-0.12, 0.12, 1.6, 1.2, 1.2, 0.8, 'gris').bloque(0.34, 0, 2.4, 1.2, 1.2, 0.8, 'rojo');
    return l.bloque(2.7, 0.6, 0, 0.8, 0.8, 0.8, 'rojo').cara('i', 3.1, 1.4, 0.4, '<path d="M0 -12V3M0 11V12" stroke="#fff" stroke-width="6" stroke-linecap="round"/>').fin();
  },
  () => { // 10. Escalera
    const l = lienzo();
    for (let i = 4; i >= 0; i--) l.bloque(0, (4 - i) * 0.8, 0, 2, 0.8, (i + 1) * 0.5, i === 4 ? 'onda' : 'gris');
    return l.fin();
  },
];

export const EXTRA = {
  copias: () => lienzo().bloque(0, 0, 0, 1.6, 1.6, 1.6, 'onda').letra('i', 0.8, 1.6, 0.8, 'zodl', '#0c0c0e', 25)
    .bloque(2.3, -2.3, 0, 1.6, 1.6, 1.6, 'rojo').letra('i', 3.1, -0.7, 0.8, 'z0dl', '#fff', 25).fin(),
  privacidad: () => lienzo().bloque(0.4, 0.4, 0, 0.5, 0.5, 0.5, 'gris').bloque(0, 0, 0, 1.3, 1.3, 1.3, 'hueco')
    .bloque(2, 0, 0, 1.3, 1.3, 0.65, 'onda').bloque(2, 0, 0.65, 1.3, 1.3, 0.65, 'hueco').bloque(4, 0, 0, 1.3, 1.3, 1.3, 'onda').fin(),
  dolares: () => lienzo().bloque(0, 0, 0, 1.6, 1.6, 1.6, 'gris').letra('i', 0.8, 1.6, 0.8, '$', '#1b1c21', 50)
    .bloque(2.3, -2.3, 0, 1.6, 1.6, 1.6, 'onda').letra('i', 3.1, -0.7, 0.8, 'ZEC', '#0c0c0e', 32).fin(),
  cuantica: () => {
    const e = (g) => `<ellipse cx="0" cy="0" rx="128" ry="42" transform="rotate(${g})" fill="none" stroke="#dfe2e8" stroke-width="2.4"/>`;
    return lienzo().linea([[-1.3, 1.3, 0.75], [-1.3, 1.3, 0.75]], 'none').linea([[1.3, -1.3, 0.75], [1.3, -1.3, 0.75]], 'none').linea([[0, 0, 2.4], [0, 0, 2.4]], 'none').linea([[0, 0, -2.4], [0, 0, -2.4]], 'none')
      .suelto(e(30) + e(-30) + e(90)).bloque(-0.6, -0.6, -0.6, 1.2, 1.2, 1.2, 'onda').suelto('<circle cx="111" cy="64" r="8" fill="#dfe2e8"/><circle cx="-111" cy="64" r="8" fill="#dfe2e8"/><circle cy="-128" r="8" fill="#dfe2e8"/>').fin();
  },
};

/** Bloque del curso: abierto si falta por leer, cerrado si ya está leído. */
export const ESLABON = lienzo().bloque(0, 0, 0, 1, 1, 1, 'hueco').fin('ab') + lienzo().bloque(0, 0, 0, 1, 1, 1, 'oro').fin('ce');

/** Portada: el mismo pago en abierto y blindado. Los bloques se cierran al cambiar. */
export function pago() {
  const P = [0, 3, 6];
  const capa = (cerrado) => {
    const l = lienzo();
    P.forEach((x, i) => {
      if (i && cerrado) l.onda(x - 1.6, x, 0.7, 0.7, 2, 0.24);
      else if (i) l.linea([[x - 1.6, 0.7, 0.7], [x, 0.7, 0.7]], '#5c5f68', 4);
      if (cerrado) return l.bloque(x, 0, 0, 1.4, 1.4, 1.4, 'onda');
      return l.bloque(x + 0.4, 0.4, 0, 0.6, 0.6, i === 1 ? 0.35 : 0.8, 'gris').bloque(x, 0, 0, 1.4, 1.4, 1.4, 'hueco');
    });
    return l.fin(cerrado ? 'ce' : 'ab');
  };
  return capa(false) + capa(true);
}

/** Resultado del comprobador. */
export const SELLO = {
  red: lienzo().bloque(0, 0, 0, 1.3, 1.3, 1.3, 'rojo').linea([[0.5, 1.3, 1.3], [0.75, 1.3, 0.9], [0.45, 1.3, 0.6], [0.7, 1.3, 0]], '#0c0c0e', 5).fin('red'),
  ok: lienzo().bloque(0, 0, 0, 1.3, 1.3, 1.3, 'onda').cara('i', 0.65, 1.3, 0.65, '<circle r="25" fill="#f3b724"/><path d="M-13 0L-4 10L14 -10" fill="none" stroke="#0c0c0e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>').fin('ok'),
  duda: lienzo().bloque(0, 0, 0, 1.3, 1.3, 1.3, 'hueco').letra('i', 0.65, 1.3, 0.65, '?', '#fff', 42).fin('duda'),
};
