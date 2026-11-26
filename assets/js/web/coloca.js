// coloca.js — Práctica «Coloca la página» (Flexbox y diseño adaptable). El HTML no se toca; la hoja de partida trae
// colores y letra, y el alumno escribe la colocación. Cada objetivo se comprueba por geometría y estilos calculados
// en dos vistas: escritorio (1100 px) y móvil (380 px). Vale cualquier solución que dé el resultado.

export const ANCHO_ESCRITORIO = 1100, ANCHO_MOVIL = 380;

const BANNER = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="300" viewBox="0 0 1200 300">
<rect width="1200" height="300" fill="#dcefdc"/><rect y="236" width="1200" height="64" fill="#9cc79e"/>
<g fill="none" stroke="#2e7d32" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
<circle cx="430" cy="190" r="70"/><circle cx="700" cy="190" r="70"/>
<path d="M430 190 L520 110 L640 110 L700 190 M520 110 L575 190 L640 110 M575 190 L430 190 M505 92 L540 92 M640 110 L630 80 L665 80"/></g>
<text x="830" y="140" font-family="Arial, sans-serif" font-size="46" font-weight="bold" fill="#2e7d32">Rueda Libre</text>
<text x="830" y="185" font-family="Arial, sans-serif" font-size="26" fill="#2e7d32">Taller de bicicletas</text></svg>`);

export const HTML = `<header>
  <h1>Rueda Libre</h1>
  <nav>
    <a href="servicios.html">Servicios</a>
    <a href="precios.html">Precios</a>
    <a href="contacto.html">Contacto</a>
  </nav>
</header>
<main>
  <h2>Qué hacemos</h2>
  <div class="tarjetas">
    <div class="tarjeta">
      <h3>Puesta a punto</h3>
      <p>Revisamos frenos, cambios, cadena y ruedas, y la dejamos lista para rodar.</p>
      <a href="servicios.html">Ver más</a>
    </div>
    <div class="tarjeta">
      <h3>Pinchazos</h3>
      <p>Al momento.</p>
      <a href="precios.html">Precios</a>
    </div>
    <div class="tarjeta">
      <h3>Bicis eléctricas</h3>
      <p>Batería, motor y pantalla: diagnóstico y reparación con piezas originales de cada marca.</p>
      <a href="contacto.html">Pide cita</a>
    </div>
  </div>
  <img src="img/taller.png" alt="Una bicicleta en el taller Rueda Libre" width="1200" height="300">
</main>
<footer>
  <p>Calle del Río, 8 · Abrimos de lunes a sábado</p>
</footer>`;

export const CSS_INICIAL = `/* Rueda Libre · hoja de estilos */
body {
  font-family: Arial, sans-serif;
  color: #333333;
  background-color: #f4f6f8;
  margin: 0;
}
header {
  background-color: #2e7d32;
  color: white;
  padding: 12px 24px;
}
h1 {
  font-size: 28px;
  margin: 0;
}
nav a {
  color: white;
  font-weight: bold;
  text-decoration: none;
}
main {
  padding: 16px;
}
h2 {
  color: #2e7d32;
}
.tarjeta {
  background-color: white;
  border: 1px solid #c9d5df;
  border-radius: 8px;
  padding: 16px;
}
.tarjeta h3 {
  margin: 0 0 8px;
  color: #2e7d32;
}
.tarjeta a {
  color: #2e7d32;
  font-weight: bold;
}
footer {
  background-color: #263238;
  color: white;
  text-align: center;
  padding: 12px;
}

/* ==============================================
   Escribe aquí debajo lo que falta para colocar
   la página (mira la lista de objetivos).
   La @media, si la necesitas, va la última.
   ============================================== */

`;

export const documento = css => `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Rueda Libre</title><style>${css}</style></head><body>${HTML.replace('img/taller.png', BANNER)}</body></html>`;

// ---------- Medidas ----------
const est = el => el.ownerDocument.defaultView.getComputedStyle(el);
const px = v => parseFloat(v) || 0;
const caja = el => el.getBoundingClientRect();
function contenido(el) {
  const r = caja(el), s = est(el);
  return { l: r.left + px(s.borderLeftWidth) + px(s.paddingLeft), r: r.right - px(s.borderRightWidth) - px(s.paddingRight) };
}
function texto(el) { const rg = el.ownerDocument.createRange(); rg.selectNodeContents(el); return rg.getBoundingClientRect(); }
const todos = (d, sel) => [...d.querySelectorAll(sel)];
const enFila = (els, tol = 1) => { const t = els.map(e => caja(e).top); return Math.max(...t) - Math.min(...t) <= tol; };
const enColumna = els => els.every((e, i) => i === 0 || caja(e).top >= caja(els[i - 1]).bottom - 1);
const medio = r => (r.top + r.bottom) / 2;

function menuEnFila(d) {
  const a = todos(d, 'nav a');
  if (a.length !== 3 || !enFila(a)) return false;
  const huecos = [caja(a[1]).left - caja(a[0]).right, caja(a[2]).left - caja(a[1]).right];
  return huecos.every(g => g >= 8) && Math.abs(huecos[0] - huecos[1]) <= 2;
}
function tarjetasEnFila(d) {
  const t = todos(d, '.tarjeta'), c = contenido(d.querySelector('.tarjetas'));
  if (t.length !== 3 || !enFila(t)) return false;
  const w = t.map(e => caja(e).width);
  return Math.max(...w) - Math.min(...w) <= 1 && Math.abs(caja(t[0]).left - c.l) <= 1.5 && Math.abs(caja(t[2]).right - c.r) <= 1.5;
}
function mainCentrado(d) {
  const m = d.querySelector('main'), r = caja(m), c = contenido(m), vw = d.documentElement.clientWidth;
  const izq = r.left, der = vw - r.right;
  return c.r - c.l <= 900.5 && c.r - c.l >= 700 && izq >= 20 && Math.abs(izq - der) <= 1;
}
function imagenCabe(d) {
  const img = d.querySelector('img'), r = caja(img), c = contenido(img.parentElement);
  return r.width > 50 && r.width <= c.r - c.l + 0.5 && Math.abs(r.height / r.width - 0.25) <= 0.01;
}

// ---------- Objetivos (la bolsa, en el orden en que se muestran) ----------
export const OBJETIVOS = [
  { id: 'menu', titulo: 'El menú en una fila, con el mismo hueco entre los enlaces.',
    pista: 'display: flex se pone en el contenedor, nav, y sus hijos (los enlaces) se colocan en fila. El hueco entre ellos se da con gap, por ejemplo gap: 20px.',
    cumple: (E) => menuEnFila(E) },
  { id: 'tarjetas', titulo: 'Las tres tarjetas en una fila, del mismo ancho y ocupando toda la fila.',
    pista: 'Pon display: flex (y un gap) en la caja que contiene las tarjetas, .tarjetas, y flex: 1 en cada .tarjeta para que se repartan el espacio a partes iguales.',
    cumple: (E) => tarjetasEnFila(E) },
  { id: 'main', titulo: 'En el escritorio, el contenido (main) centrado y de 900 px de ancho como mucho.',
    pista: 'Dale a main un ancho máximo, max-width: 900px, y márgenes automáticos a los lados, margin: 0 auto. Ojo: text-align: center centra el texto, no la caja.',
    cumple: (E) => mainCentrado(E) },
  { id: 'caja', titulo: 'En todas las cajas, el ancho incluye el relleno y el borde.',
    pista: 'Con el selector universal (el asterisco, «todos los elementos») y box-sizing: border-box, el width de cada caja incluye su relleno y su borde.',
    cumple: (E) => ['header', 'nav', 'main', 'h1', 'h2', '.tarjetas', '.tarjeta', 'img', 'footer'].every(s => todos(E, s).every(e => est(e).boxSizing === 'border-box')) },
  { id: 'imagen', titulo: 'La imagen no se sale de su caja y no se deforma, ni en el escritorio ni en el móvil.',
    pista: 'img { max-width: 100%; height: auto; }: como mucho el ancho de su caja, y el alto se ajusta solo para que no se deforme.',
    cumple: (E, M) => imagenCabe(E) && imagenCabe(M) },
  { id: 'cabecera', titulo: 'En la cabecera, el título a la izquierda y el menú a la derecha, centrados en vertical.',
    pista: 'Convierte header en contenedor flex: justify-content: space-between lleva el título a la izquierda y el menú a la derecha, y align-items: center los centra en vertical.',
    cumple: (E) => {
      const hd = E.querySelector('header'), c = contenido(hd), t1 = texto(E.querySelector('h1')), a = todos(E, 'nav a');
      const primero = texto(a[0]), ultimo = texto(a[a.length - 1]);
      return Math.abs(t1.left - c.l) <= 2 && Math.abs(ultimo.right - c.r) <= 2 && Math.abs(medio(t1) - medio(primero)) <= 3;
    } },
  { id: 'media', titulo: 'A 600 px o menos (el móvil), el menú y las tarjetas en columna; en el escritorio siguen en fila.',
    pista: 'Al final de la hoja: @media (max-width: 600px) { … } y, dentro, nav y .tarjetas con flex-direction: column. Fíjate en las dos parejas de llaves.',
    necesita: ['menu', 'tarjetas'],
    cumple: (E, M) => enFila(todos(E, 'nav a')) && enFila(todos(E, '.tarjeta')) && enColumna(todos(M, 'nav a')) && enColumna(todos(M, '.tarjeta')) },
  { id: 'h1', titulo: 'A 600 px o menos, el título de la cabecera (h1) más pequeño que en el escritorio.',
    pista: 'Dentro de una @media (max-width: 600px), al final de la hoja, una regla para h1 con un font-size más pequeño, por ejemplo 22px.',
    cumple: (E, M) => px(est(M.querySelector('h1')).fontSize) <= px(est(E.querySelector('h1')).fontSize) - 2 },
];

// ---------- Errores típicos que se avisan ----------
const sinComentarios = css => css.replace(/\/\*[\s\S]*?\*\//g, '');
const norma = s => s.replace(/\s+/g, ' ').trim();
export function avisos(E, M, css) {
  const lista = [], limpio = sinComentarios(css);
  const tarjeta = todos(E, '.tarjeta'), enlaces = todos(E, 'nav a');
  if (tarjeta.some(e => est(e).display === 'flex') && est(E.querySelector('.tarjetas')).display !== 'flex')
    lista.push('Has puesto display: flex en .tarjeta: así lo que se pone en fila es lo de dentro de cada tarjeta. display: flex va en el padre, .tarjetas.');
  if (enlaces.some(e => est(e).display === 'flex') && est(E.querySelector('nav')).display !== 'flex')
    lista.push('Has puesto display: flex en los enlaces: así se colocan sus letras, no el menú. display: flex va en el padre, nav.');
  const hoja = M.querySelector('style') && M.querySelector('style').sheet;
  if (hoja) {
    const reglas = [...hoja.cssRules], pisadas = new Set();
    reglas.forEach((r, i) => {
      if (!(r.media && r.cssRules)) return;
      for (const dentro of r.cssRules) {
        if (!dentro.style) continue;
        const props = [...dentro.style];
        for (const despues of reglas.slice(i + 1))
          if (despues.style && !despues.media && norma(despues.selectorText) === norma(dentro.selectorText) && props.some(p => despues.style.getPropertyValue(p) !== ''))
            pisadas.add(norma(dentro.selectorText));
      }
    });
    if (pisadas.size) lista.push(`Tu @media está escrita antes de la regla de ${[...pisadas].join(', ')} que tiene que cambiar, y esa regla la pisa. La @media va al final de la hoja, para que gane a las reglas anteriores.`);
  }
  if (/\b(?:padding|margin)(?:-[a-z]+)?\s*:[^;{}]*,/i.test(limpio))
    lista.push('Hay una coma en un padding o un margin. Los valores se separan con espacios, no con comas: con la coma, el navegador ignora la línea entera.');
  if (/display\s*:\s*inline\s+block/i.test(limpio))
    lista.push('«inline block» no existe: es inline-block, una sola palabra con guion.');
  if (est(E.querySelector('main')).textAlign === 'center' && !mainCentrado(E))
    lista.push('text-align: center centra el texto dentro de main, no la caja. Para centrar la caja: max-width y margin: 0 auto.');
  return lista;
}

// ---------- Caso con semilla ----------
export function azar(semilla) {
  let s = (semilla >>> 0) || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export function crearCaso(semilla) {
  const sig = azar(semilla), n = sig() < 0.5 ? 5 : 6;
  const ids = OBJETIVOS.map(o => o.id);
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(sig() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  const elegidos = new Set(ids.slice(0, n));
  // La columna del móvil solo tiene sentido si en el escritorio están en fila.
  if (elegidos.has('media')) for (const dep of OBJETIVOS.find(o => o.id === 'media').necesita) elegidos.add(dep);
  for (const id of [...ids].reverse()) {
    if (elegidos.size <= n) break;
    if (elegidos.has(id) && !['media', 'menu', 'tarjetas'].includes(id)) elegidos.delete(id);
  }
  return { semilla, objetivos: OBJETIVOS.filter(o => elegidos.has(o.id)) };
}
