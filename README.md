# Zblind 🛡️ Zcash en español

[![pruebas](https://github.com/riberasistemas/zblind/actions/workflows/pruebas.yml/badge.svg)](https://github.com/riberasistemas/zblind/actions/workflows/pruebas.yml) [![Licencia BSD](https://img.shields.io/badge/licencia-BSD--3--Clause-green)](LICENSE)

**Zblind** es una web y un bot de Telegram, gratuitos y de código abierto, que enseñan **Zcash desde cero** a hispanohablantes y les ayudan a no caer en copias falsas. Sin Premium, sin publicidad y sin consejos de inversión.

👉 **Pruébalo:** [en la web](https://zblind.org), sin registro, o en Telegram: [@ZblindBot](https://t.me/ZblindBot?start=github) · 🇬🇧 [In English](#english)

## Por qué existe

Quien oye hablar de Zcash en Telegram se encuentra con carteras falsas y «soportes» que piden la frase de recuperación. Zblind resuelve ese primer paso sin salir del chat:

- **Un curso con principio y final:** 10 lecciones de un minuto, al día con NU8 e Ironwood.
- **Un comprobador de copias con reglas fijas, sin IA:** pegas un enlace, una cuenta o un mensaje y te dice si huele a estafa.
- **Un freno de seguridad:** si alguien pega por error su frase de recuperación, el bot borra el mensaje, no la guarda y no se la pasa a la IA.
- **La puerta a la comunidad:** al terminar, lleva a [Zcash en Español](https://zcashesp.com).

## Apoya el proyecto

Zblind funciona en planes gratuitos: lo que se dona paga **tiempo de trabajo**, no servidores caros. Sirve para mantener las lecciones al día cuando cambia Zcash, escribir otras nuevas y contestar a la gente.

- **En ZEC:** [campaña en ZecFund](https://zecfund.me/f/zblind-learn-zcash-in-spanish-free-and-ad-free). El total recaudado se comprueba en público con una clave de visualización.
- **En ETH o dólares digitales:** [Zblind en Giveth](https://giveth.io/project/zblind-learn-zcash-in-spanish), página oficial del proyecto.
- **Sin dinero:** pásaselo a alguien que esté empezando, o [cuéntanos qué falla](https://github.com/riberasistemas/zblind/issues).

## Qué hace

| | |
|---|---|
| 💰 **Precio** | ZEC en la moneda de cada país (euros, pesos mexicanos, argentinos, colombianos, chilenos, uruguayos, dominicanos, soles, dólares…), en dólares, frente a BTC y en **Maya Protocol** (precio descentralizado, calculado en cadena). |
| 🎓 **Curso «Zcash desde cero»** | 10 lecciones cortas: qué es Zcash, diferencia con Bitcoin, direcciones blindadas, claves de visualización, carteras de autocustodia, cómo blindar, **Ironwood (NU6.3)** y riesgos. Extras: copias falsas, dólares digitales y **ordenadores cuánticos (NU8 y Bonsai)**. |
| 🔎 **¿Es esto una copia?** | Compara enlaces, cuentas y mensajes con la lista oficial de z.cash y busca señales de estafa. |
| 📥 **Cobrar en ZEC** | Código QR de pago (ZIP-321) hecho en nuestro servidor. El dinero va de cartera a cartera: el bot no lo toca. |
| 🛡️ **Guía de privacidad** | Buenas prácticas para usar Zcash en privado (direcciones `u1`, blindar lo que llega de un exchange, pasar de Orchard o Sapling a Ironwood…). |
| 🌐 **Red Zcash** | Altura de bloque, ZEC emitidos y **qué parte está blindada**, por fondo (Ironwood, Orchard, Sapling, Sprout, transparente, reserva). |
| 🔔 **Alertas** | En lenguaje normal y en tu moneda: «avísame si zcash baja de 900». |
| ❓ **Preguntas libres** | Responde dudas sobre Zcash con la IA gratuita de Cloudflare, anclada a una lista de hechos verificados y sin dar consejos de inversión. |
| ☀️ **Resumen diario** | Si eliges tu país, a las 9:00 de allí: precio, % blindado y un consejo de privacidad. |
| 🌎 **15 países** | España, México, Argentina, Colombia, Venezuela, Chile, Perú, Uruguay, Ecuador, Rep. Dominicana, Puerto Rico, Centroamérica y EE. UU. |

## Fuentes de datos

- **Coinbase** (API pública): precio de ZEC y BTC en cada moneda y velas horarias.
- **Maya Protocol** (Midgard, fondo `ZEC.ZEC`): precio de ZEC en un exchange descentralizado.
- **Explorador de Zcash de Nighthawk** (código abierto): estado de la red y fondos de valor (`valuePools`).
- **QuickChart**: imagen del gráfico de 72 horas.

## Cómo está hecho

- **Cloudflare Workers** + **D1** (SQLite) + **Workers AI** (Llama 3.3), todo en el plan gratuito.
- Sin dependencias: JavaScript estándar (ESM).
- Un motor que se ejecuta cada minuto (precios y alertas) y cada 10 minutos (cambio en 24 h, Maya y red), respetando los límites del plan gratuito (≤ 50 consultas de D1 y ≤ 50 peticiones externas por ejecución).
- Webhook de Telegram con secreto; los secretos viven en Cloudflare, nunca en el código.

```
src/
  worker.js    entrada: /webhook (Telegram), /tick (cada minuto), /setup
  bot.js       conversación: botones, texto libre, curso, alertas, ajustes, opinión
  engine.js    precios, alertas y resumen diario por zona horaria
  market.js    Coinbase, Maya Protocol y explorador de Zcash
  lessons.js   curso, guía de privacidad y hechos para la IA
  copias.js    comprobador de copias falsas, con reglas fijas
  semilla.js   detecta frases de recuperación pegadas por error
  cobro.js     direcciones de Zcash y peticiones de pago (ZIP-321)
  nlu.js       reglas + IA para entender lo que escribe la gente
  render.js    todos los textos
  db.js        D1
test/          pruebas (node --test), con datos simulados
```

## Ejecutarlo tú

```bash
npm test                                        # pruebas
npx wrangler d1 create zash-bot                 # y pon el database_id en wrangler.toml
npx wrangler d1 migrations apply zash-bot --remote
npx wrangler secret put BOT_TOKEN               # token de @BotFather
npx wrangler secret put WEBHOOK_SECRET          # una cadena aleatoria
npx wrangler secret put ADMIN_IDS               # tu ID de Telegram (opiniones y /stats)
npx wrangler secret put RELOJ_SECRET            # si usas un Worker reloj que llame a /tick
# Otras cuentas tuyas: escribe /equipo al bot desde la de administrador y no contarán en /stats
npx wrangler deploy
curl "https://TU-WORKER.workers.dev/setup?secret=WEBHOOK_SECRET"
```

Para el minuto a minuto, añade un Cron Trigger (`* * * * *`) en `wrangler.toml` o un Worker reloj que haga `POST /tick` con la cabecera `x-reloj-secret`.

## Privacidad

Guarda el ID, el nombre y el nombre de usuario de Telegram, el país, las alertas, por dónde llegaste, el avance en el curso, cuántas preguntas haces al día (no su texto), el último día de uso, las opiniones que mandas y, solo si lo pides, tu dirección de cobro. No vende ni comparte datos. Las preguntas se procesan con Workers AI y Zblind no las guarda. `/borrar_mis_datos` lo borra todo de la base de datos.

## English

**Zblind** is a free, open source (BSD 3-Clause) Telegram bot that teaches **Zcash from scratch in Spanish** and helps newcomers avoid fake wallets and support scams. No ads, no paid tier, no investment advice.

- **A short course:** ten one-minute lessons plus extras, up to date with Ironwood and NU8.
- **A fake checker with fixed rules, no AI:** paste a link, an account or a message and it compares it with the official z.cash ecosystem list.
- **A safety net:** if someone pastes a recovery phrase by mistake, the bot deletes the message, never stores it and never sends it to the AI.
- **Useful tools:** local prices, alerts, live shielded supply and ZIP-321 payment QR codes. It never touches anyone's money.

It launched in October 2026 and is still small. Donations pay for time, not servers: keeping lessons accurate, writing new ones and answering people. Fund it in ZEC on [ZecFund](https://zecfund.me/f/zblind-learn-zcash-in-spanish-free-and-ad-free), where the total is publicly verifiable, or in ETH and stablecoins on [Giveth](https://giveth.io/project/zblind-learn-zcash-in-spanish).

## Licencia

[BSD de 3 cláusulas](LICENSE). El generador de códigos QR (`src/qr.js`) conserva el aviso MIT de Project Nayuki, y la letra JetBrains Mono, su licencia OFL · Un proyecto de riberasistemas. Zcash es una marca de sus titulares; Zblind es un proyecto independiente de la comunidad.
