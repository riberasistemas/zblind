// Guías largas para quien llega desde un buscador. El curso va aparte y no depende de ellas.
// Solo hechos con fuente, sin recomendar plataformas ni dar consejos de inversión. Revisadas con las fuentes el 02/01/2027.
// Volver a mirar antes del 10/07/2027: ese día empieza a aplicarse el reglamento europeo contra el blanqueo.

const a = (u, t) => `<a href="${u}">${t}</a>`;
const fuentes = (l) => `<h2>Fuentes</h2><ul>${l.map(([u, t]) => `<li>${a(u, t)}</li>`).join('')}</ul><p class="nota">Revisado el 2 de enero de 2027. Esta guía informa; no es un consejo de inversión, legal ni fiscal. ¿Ves un error? ${a('https://github.com/riberasistemas/zblind/issues', 'Avísanos')}.</p>`;
const AMLR = 'https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32024R1624';
const UE = `<p>El ${a(AMLR, 'Reglamento (UE) 2024/1624')}, contra el blanqueo de capitales, se aplica desde el <b>10 de julio de 2027</b>. Su artículo 79 prohíbe a las plataformas mantener cuentas que permitan ocultar las operaciones, «en particular mediante monedas de mejora del anonimato». Por su definición, que incluye las monedas con privacidad opcional, lo esperable es que Zcash entre en ese grupo.</p>`;

export const GUIAS = [
  {
    ruta: 'que-es-zcash/', dib: 0, h1: 'Qué es Zcash y cómo funciona', menu: 'Qué es Zcash',
    titulo: 'Qué es Zcash (ZEC) y cómo funciona, explicado fácil',
    resumen: 'Qué es Zcash, en qué se diferencia de Bitcoin, qué significa pagar en blindado, qué riesgos tiene y si es legal. En español y sin tecnicismos.',
    html: `<p><b>Zcash es dinero digital que permite elegir si tus pagos se ven o no.</b> Funciona por internet, sin bancos, y su moneda se llama ZEC. Se parece mucho a Bitcoin, con una diferencia importante: puede ocultar quién paga, quién cobra y cuánto.</p>
<h2>De dónde sale</h2>
<p>Lo crearon en 2016 científicos de varias universidades, que partieron del código de Bitcoin. Por eso comparten lo básico:</p>
<ul><li>Habrá como máximo <b>21 millones de ZEC</b>.</li><li>Las monedas nuevas salen de la minería, y la cantidad se reduce a la mitad cada cuatro años, más o menos.</li><li>Ninguna empresa ni gobierno puede crear más por su cuenta.</li></ul>
<p>Zcash es la red y ZEC es la moneda, aunque casi todo el mundo usa los dos nombres para lo mismo.</p>
<h2>En qué se diferencia de Bitcoin</h2>
<p>En Bitcoin, todos los movimientos quedan escritos en un registro público. No pone tu nombre, pero quien sepa qué dirección es tuya puede ver cuánto tienes y qué haces con ello.</p>
<p>En Zcash puedes elegir entre dos tipos de dirección:</p>
<ul><li><b>Transparente</b> (empieza por <code>t</code>): funciona como en Bitcoin, con todo a la vista.</li><li><b>Blindada</b> (las más usadas empiezan por <code>u1</code>): la red cifra quién paga, quién cobra, el importe y el mensaje.</li></ul>
<h2>Cómo puede ser privado y fiable a la vez</h2>
<p>Con unas pruebas matemáticas llamadas <b>pruebas de conocimiento cero</b>. Permiten demostrar que algo es cierto sin enseñar los datos. La red comprueba que el dinero existe y que no se gasta dos veces, pero no ve de quién es ni cuánto hay.</p>
<p>La privacidad completa solo se da cuando el pago va <b>de una dirección blindada a otra blindada</b>. Si una de las dos es transparente, esa parte queda a la vista.</p>
<h2>Para qué le sirve a una persona normal</h2>
<ul><li>Para que quien te paga no sepa cuánto tienes ahorrado.</li><li>Para cobrar un trabajo sin publicar lo que ganas.</li><li>Para donar sin que tu nombre quede en una lista.</li></ul>
<p>Si tienes que justificar un movimiento, puedes dar una <b>clave de visualización</b>. Deja ver tus operaciones a quien tú decidas, sin permiso para gastar.</p>
<h2>Qué riesgos tiene</h2>
<ul><li><b>El precio sube y baja mucho.</b> No metas dinero que puedas necesitar.</li><li><b>Tú guardas la llave.</b> Si pierdes la frase de recuperación de tu cartera, nadie puede devolverte el dinero.</li><li><b>Hay estafas.</b> Nadie de verdad te pedirá esa frase. Si dudas de un mensaje, pásalo por el <a href="{{raiz}}comprobar/">comprobador</a>.</li><li><b>Los pagos no se deshacen.</b> Comprueba la dirección antes de enviar.</li></ul>
<h2>¿Es legal?</h2>
<p>En la Unión Europea, tener Zcash en tu propia cartera es legal. Lo que va a cambiar es lo que pueden ofrecer las empresas:</p>
${UE}
<p>La prohibición se dirige a las empresas. El mismo texto aclara que no se aplica a quien fabrica carteras de autocustodia si no tiene acceso a los fondos. Fuera de la Unión Europea, mira la norma de tu país.</p>
<h2>Por dónde seguir</h2>
<p>Haz el <a href="{{raiz}}curso/">curso gratis</a>: son diez lecciones de un minuto. Si ya lo tienes claro, lee <a href="{{raiz}}como-comprar-zcash/">cómo comprar Zcash y guardarlo bien</a>.</p>
${fuentes([['https://z.cash/learn/what-is-zcash/', 'z.cash: qué es Zcash'], ['https://z.cash/learn/how-is-zcash-different-than-bitcoin/', 'z.cash: diferencias con Bitcoin'], ['https://z.cash/learn/does-zcash-have-a-max-supply/', 'z.cash: el límite de 21 millones'], ['https://z.cash/learn/is-zcash-traceable/', 'z.cash: si se puede rastrear'], [AMLR, 'Reglamento (UE) 2024/1624, artículos 2, 79 y 90, y considerando 160']])}`,
  },
  {
    ruta: 'como-comprar-zcash/', dib: 4, h1: 'Cómo comprar Zcash y guardarlo bien', menu: 'Cómo comprar Zcash',
    titulo: 'Cómo comprar Zcash (ZEC) paso a paso y con seguridad',
    resumen: 'Cómo comprar Zcash paso a paso: elegir una plataforma autorizada, pasar los ZEC a tu cartera, blindarlos y evitar estafas. No vendemos nada.',
    html: `<p><b>Para comprar Zcash necesitas una cartera tuya y una plataforma autorizada en tu país.</b> Compras allí, pasas los ZEC a tu cartera y los blindas. Zblind no vende ZEC, no cobra comisión de ninguna plataforma y no te dice si debes comprar.</p>
<h2>Antes de empezar</h2>
<ul><li>El precio cambia mucho en poco tiempo. Decide cuánto podrías perder sin que te afecte.</li><li>No hace falta comprar una moneda entera: se puede comprar una parte pequeña.</li><li>La plataforma te pedirá un documento de identidad. Es normal: la ley la obliga a saber quién eres.</li></ul>
<h2>1. Prepara tu cartera</h2>
<p>Elige una cartera que use direcciones blindadas por defecto, que es lo que aconseja z.cash. La lista oficial está en ${a('https://z.cash/ecosystem/', 'z.cash/ecosystem')}. Entra desde ahí, no desde un anuncio.</p>
<p>Al crearla te dará una <b>frase de recuperación</b>. Escríbela en papel y guárdala. No le hagas una foto ni se la des a nadie.</p>
<h2>2. Elige una plataforma autorizada</h2>
<p>No recomendamos ninguna, pero sí puedes comprobar cuatro cosas:</p>
<ul><li><b>Que esté autorizada.</b> En España, búscala en la ${a('https://www.cnmv.es/portal/Consultas/Proveedores-Servicios-Criptoactivos.aspx', 'lista de la CNMV')}. En el resto de la Unión Europea hay un registro de ${a('https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica', 'ESMA')}. En otros países, pregunta al supervisor financiero.</li><li><b>Que venda ZEC en tu país.</b> No todas lo hacen.</li><li><b>Que te deje sacarlos a tu cartera.</b> Algunas solo permiten comprar y vender dentro. Si no puedes sacarlos, dependes de ellas.</li><li><b>Cuánto cuesta en total.</b> Suma la comisión de compra, la de retirada y la diferencia con el precio de mercado.</li></ul>
<h2>3. Compra</h2>
<p>Mira antes <a href="{{raiz}}precio/">el precio de ZEC en tu moneda</a>, para saber si lo que te piden es razonable. Si es la primera vez, prueba con poco hasta que conozcas todos los pasos.</p>
<h2>4. Pásalos a tu cartera</h2>
<p>En tu cartera, abre «Recibir» y copia la dirección. En la plataforma, elige retirar ZEC y pégala.</p>
<ul><li>Si la plataforma acepta direcciones <code>u1</code>, usa esa.</li><li>Si solo acepta las que empiezan por <code>t</code>, usa la dirección transparente de tu cartera. Es habitual.</li><li>Compara el principio y el final de la dirección. Hay programas maliciosos que la cambian al pegarla.</li><li>Envía primero una cantidad pequeña y espera a que llegue.</li></ul>
<h2>5. Blíndalos</h2>
<p>Si llegaron a una dirección transparente, ese envío se ve en la red. Busca en tu cartera la opción de <b>blindar</b>; algunas lo hacen solas. A partir de ahí, los pagos entre direcciones blindadas serán privados.</p>
<p>La plataforma seguirá sabiendo quién eres y cuánto compraste. Blindar protege lo que haces después, no borra la compra.</p>
<h2>Estafas habituales al comprar</h2>
<ul><li><b>Webs copiadas.</b> Imitan a una plataforma o a una cartera y salen en anuncios. Escribe tú la dirección.</li><li><b>Falso soporte.</b> Te escribe por privado para «desbloquear» tu compra.</li><li><b>Alguien que invierte por ti</b> y promete ganancias seguras. No existen.</li><li><b>Un pago para poder retirar.</b> Si te piden dinero para sacar tu dinero, es una estafa.</li></ul>
<p>Si te llega algo raro, pégalo en el <a href="{{raiz}}comprobar/">comprobador</a>. No sale de tu aparato. Si vas a comprar a otra persona, lee antes <a href="{{raiz}}curso/dolares-digitales/">los consejos para compras entre particulares</a>.</p>
<h2>¿Se podrá comprar Zcash en Europa después de julio de 2027?</h2>
${UE}
<p>Por eso es probable que las plataformas de la Unión Europea dejen de ofrecerlo, y alguna puede hacerlo antes. Los ZEC que tengas en tu propia cartera seguirán siendo tuyos. Si los tienes en una plataforma, lee sus avisos y no esperes al último día para decidir qué hacer.</p>
<h2>¿Hay que pagar impuestos?</h2>
<p>Depende de tu país. En España, la ganancia o la pérdida se declara en la renta cuando vendes ZEC y también cuando los cambias por otra criptomoneda, según la ${a('https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c11-ganancias-perdidas-patrimoniales/monedas-virtuales/compra-venta-monedas-virtuales-tributacion-inversor.html', 'Agencia Tributaria')}. Guarda la fecha, el importe y la comisión de cada operación.</p>
<h2>Si todavía tienes dudas</h2>
<p>Lee primero <a href="{{raiz}}que-es-zcash/">qué es Zcash y cómo funciona</a> o haz el <a href="{{raiz}}curso/">curso gratis</a>. No hay ninguna prisa por comprar.</p>
${fuentes([['https://z.cash/learn/whats-the-best-zcash-wallet/', 'z.cash: cómo elegir cartera'], ['https://z.cash/learn/whats-the-best-zcash-exchange/', 'z.cash: cómo elegir plataforma'], ['https://z.cash/learn/how-to-use-zcash/', 'z.cash: cómo usar Zcash'], ['https://www.cnmv.es/portal/mica/regulacion-criptoactivos?lang=es', 'CNMV: regulación de criptoactivos'], ['https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c11-ganancias-perdidas-patrimoniales/monedas-virtuales/compra-venta-monedas-virtuales-tributacion-inversor.html', 'Agencia Tributaria: manual de Renta 2025'], [AMLR, 'Reglamento (UE) 2024/1624']])}`,
  },
];

/** Lo que se lee bajo el título en los buscadores. Cada página, la suya. */
export const RESUMENES = {
  'curso/': 'Curso gratis de Zcash desde cero: diez lecciones de un minuto en español, sin registro, y lecciones extra sobre privacidad y estafas.',
  1: 'Qué es Zcash, de dónde sale y en qué se parece a Bitcoin, explicado en un minuto. Primera lección del curso gratis en español.',
  2: 'En Bitcoin todo queda a la vista; en Zcash puedes elegir. Qué son las direcciones transparentes y las blindadas, en un minuto.',
  3: 'Por qué querer privacidad con tu dinero es normal, y cómo enseñar tus movimientos solo a quien tú decidas con una clave de visualización.',
  4: 'Qué es una cartera de Zcash, para qué sirve la frase de recuperación y cómo guardarla para no perder tu dinero ni que te lo roben.',
  5: 'Cómo conseguir ZEC y pasarlos a tu cartera: qué es un exchange, por qué algunos usan direcciones transparentes y qué es blindar.',
  6: 'Cómo enviar Zcash en privado: de dirección blindada a blindada, con mensaje cifrado y sin dejar pistas por el camino.',
  7: 'Cómo funciona la red de Zcash: quién valida los pagos, cada cuánto se crea un bloque y cómo se financia su desarrollo.',
  8: 'Qué es Ironwood, el fondo blindado que Zcash estrenó en julio de 2026, y qué hacer si todavía tienes ZEC en Orchard.',
  9: 'Los riesgos de Zcash sin adornos: el precio, las estafas, los impuestos y las normas que llegan a la Unión Europea en 2027.',
  10: 'Has terminado el curso de Zcash. Dónde seguir aprendiendo en español: guías, vídeos, comunidad y herramientas gratis.',
  'curso/copias-falsas/': 'Cómo reconocer webs, carteras y cuentas de Zcash falsas antes de que te roben. Señales claras y qué hacer si ya has picado.',
  'curso/guia-de-privacidad/': 'Guía rápida para usar Zcash en privado: qué direcciones usar, cuándo blindar y qué errores dejan pistas.',
  'curso/dolares-digitales/': 'En qué se diferencian USDT o USDC de Zcash, y cómo comprar o vender entre particulares (P2P) sin que te estafen.',
  'curso/ordenadores-cuanticos/': 'Qué riesgo tienen los ordenadores cuánticos para Zcash, qué cambia con NU8 y Bonsai, y qué hacer con los ZEC en Sapling.',
  'precio/': 'Mira cuánto vale hoy 1 ZEC en euros, dólares, pesos o soles. El precio de Zcash en la moneda de tu país, sin registro ni anuncios.',
};
