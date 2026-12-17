// escena.js — Clases animadas: a la izquierda VS Code, a la derecha el navegador.
// La usan «Mi primer sitio web» (Tema 2, pasos.js), «Mi primera hoja de estilos» (Tema 3, pasos-css.js) y
// «Mi primer script» (Tema 3, pasos-js.js).
// Los pasos usan el ctx de aquí: crear ficheros, escribir código, ver la página, ratón, bocadillos…
// Los ficheros pueden ir en carpetas («css/estilos.css»), y el navegador carga las hojas enlazadas con <link>.
// En la clase de JavaScript también ejecuta los scripts enlazados: consola, errores con su línea y ventanas de
// alert y prompt dibujadas (no las del navegador de verdad).
import { h } from '../util.js';
import { animar, esperar, ease, actualizarAnimaciones, cancelarAnimaciones, alMomento, velocidad, pausar, enReloj, quitarReloj } from './anim.js';
import { validar, trocear, VACIOS } from './validador.js';
import { PASOS, SESIONES } from './pasos.js';

// Velocidades: normal, lenta y muy lenta. La elegida se recuerda en el navegador.
const VELOCIDADES = [[1, 'normal'], [2.2, 'lenta'], [4, 'muy lenta']];
const CLAVE_VEL = 'taller-web-velocidad-clase';

// Lo que cambia de una clase a otra. Sin argumentos, vistaEscena() es la del Tema 2.
const CLASE_T2 = {
  pasos: PASOS, sesiones: SESIONES, raiz: 'web-t2',
  etiqueta: 'Tema 2 · Creación de páginas web con HTML', h1: 'Mi primer sitio web, paso a paso',
  lead: 'Escribimos en VS Code y lo vemos en el navegador: el esqueleto, la ficha con listas, imagen y enlaces, el horario, el formulario, las etiquetas de HTML5, el validador y la accesibilidad.',
  inicio: { titulo: 'Mi primer sitio web', texto: 'Vamos a hacer una web de cuatro páginas, de la carpeta vacía al sitio completo. Pulsa Siguiente (→) para empezar. Cada paso se queda en pantalla hasta que pulses Siguiente.' },
  fin: { titulo: '¡Sitio web terminado!', texto: 'Cuatro páginas enlazadas con el mismo menú, imágenes con alt, una tabla, un formulario con sus label, vídeo, etiquetas semánticas y sin errores en el validador. Es la lista de comprobación del apartado 4.1.' },
  inicial: null,
};

// ---------- Resaltado de código (colores tipo VS Code) ----------
const escH = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
export function resaltar(linea) {
  let out = '', i = 0;
  const re = /(<!--[\s\S]*?(?:-->|$))|(<\/?)([a-zA-Z!][\w-]*)([^>]*)(\/?>)?/g;
  let m;
  while ((m = re.exec(linea))) {
    out += escH(linea.slice(i, m.index));
    if (m[1]) out += `<span class="c-com">${escH(m[1])}</span>`;
    else {
      const attrs = escH(m[4]).replace(/([\w:-]+)(=)("[^"]*"|'[^']*'|[^\s"']+)?/g, (_, k, eq, v) =>
        `<span class="c-atr">${k}</span>${eq}${v ? `<span class="c-val">${v}</span>` : ''}`);
      out += `<span class="c-pun">${escH(m[2])}</span><span class="c-eti">${escH(m[3])}</span>${attrs}${m[5] ? `<span class="c-pun">${escH(m[5])}</span>` : ''}`;
    }
    i = m.index + m[0].length;
  }
  return out + escH(linea.slice(i));
}
// CSS: selector, propiedad, valor y comentarios. Va línea a línea: «{» abre declaraciones y «}» las cierra.
export function resaltarCss(linea) {
  let out = '';
  const partes = linea.split(/(\/\*.*?(?:\*\/|$))/);
  for (const parte of partes) {
    if (!parte) continue;
    if (parte.startsWith('/*')) { out += `<span class="c-com">${escH(parte)}</span>`; continue; }
    // trozos separados por llaves: antes de «{» va el selector; entre llaves, las declaraciones
    const trozos = parte.split(/([{}])/);
    let dentro = !/\{/.test(parte) && /:/.test(parte) && !/[{}]/.test(parte) && /^\s*[\w-]+\s*:(?!hover)/.test(parte);
    for (const t of trozos) {
      if (t === '{') { out += '<span class="c-pun">{</span>'; dentro = true; continue; }
      if (t === '}') { out += '<span class="c-pun">}</span>'; dentro = false; continue; }
      if (!dentro) { out += t.trim() ? `<span class="c-sel">${escH(t)}</span>` : escH(t); continue; }
      out += escH(t).replace(/([\w-]+)(\s*:\s*)([^;]*)(;?)/g, (_, k, dp, v, pc) => `<span class="c-prop">${k}</span>${dp}<span class="c-cval">${v}</span>${pc ? '<span class="c-pun">;</span>' : ''}`);
    }
  }
  return out;
}

// JavaScript: comentarios, textos, números, palabras clave y nombres de función. Va línea a línea.
const CLAVES_JS = new Set(['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'true', 'false', 'null', 'undefined', 'typeof', 'new']);
export function resaltarJs(linea) {
  let out = '', i = 0, m;
  const re = /(\/\/.*$)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|`(?:[^`\\]|\\.)*`?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(\s*\()?/g;
  // entre nombre y nombre, tras el punto, se deja partir la línea: document.<wbr>querySelector
  const hueco = t => escH(t).replace(/\./g, '.<wbr>');
  while ((m = re.exec(linea))) {
    out += hueco(linea.slice(i, m.index));
    if (m[1]) out += `<span class="c-com">${escH(m[1])}</span>`;
    else if (m[2]) out += `<span class="c-val">${escH(m[2]).replace(/\$\{[^}]*\}/g, x => `<span class="c-var">${x}</span>`)}</span>`;
    else if (m[3]) out += `<span class="c-num">${m[3]}</span>`;
    else out += `<span class="${CLAVES_JS.has(m[4]) ? 'c-key' : m[5] ? 'c-fn' : 'c-var'}">${m[4]}</span>${m[5] || ''}`;
    i = m.index + m[0].length;
  }
  return out + hueco(linea.slice(i));
}

// ---------- Imágenes y vídeos «virtuales» de la carpeta web-t2 ----------
const svg = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
const ACTIVOS = {
  'img/yo.png': svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150"><rect width="200" height="150" rx="10" fill="#ffd9a8"/><circle cx="100" cy="58" r="28" fill="#f2c9a0" stroke="#1d1b24" stroke-width="3"/><path d="M72 52c4-22 52-24 56 0-10-8-46-8-56 0z" fill="#5b3a29"/><circle cx="90" cy="58" r="3"/><circle cx="110" cy="58" r="3"/><path d="M90 70q10 8 20 0" stroke="#1d1b24" stroke-width="3" fill="none"/><path d="M58 150c4-34 80-34 84 0" fill="#4a86e8" stroke="#1d1b24" stroke-width="3"/><rect x="128" y="96" width="46" height="40" rx="4" fill="#37405a" stroke="#1d1b24" stroke-width="3"/><circle cx="151" cy="110" r="6" fill="#3fbf6a"/></svg>`),
  'img/logo.png': svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="20" fill="#e3a23b"/><text x="60" y="78" font-family="Arial" font-weight="bold" font-size="48" text-anchor="middle" fill="#fff">&lt;/&gt;</text></svg>`),
};
// Cualquier otra imagen de la carpeta img/ se dibuja como una foto genérica con su nombre
const FOTO = nombre => svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="#cfe3f5"/><circle cx="250" cy="52" r="24" fill="#ffd23f"/><path d="M0 200 L90 90 L160 170 L210 120 L320 200z" fill="#5a9e6f"/><rect x="0" y="168" width="320" height="32" fill="rgba(0,0,0,.45)"/><text x="12" y="190" font-family="Arial" font-size="16" fill="#fff">${nombre}</text></svg>`);
const activo = ruta => ACTIVOS[ruta] || (/^img\/[\w-]+\.(png|jpe?g|gif|svg|webp)$/.test(ruta) ? FOTO(ruta.slice(4)) : null);
export const ARCHIVOS_FIJOS = { 'img': ['yo.png', 'logo.png'], 'video': ['montaje.mp4'] };

// Convierte el código en la página que «pinta» el navegador
function mojibake(s) {
  // texto UTF-8 leído como Latin-1: «á» → «Ã¡»
  return s.replace(/[^\x00-\x7f]/g, c => unescape(encodeURIComponent(c)));
}
// leer(ruta): contenido de otro fichero de la carpeta (para las hojas de estilo enlazadas), o undefined si no existe
// Lo que se mete en la página cuando se ejecutan scripts (opc.scripts): la consola, los errores y las ventanas de alert,
// prompt y confirm se apuntan en __tw.eventos, y la escena los enseña después (consola de F12 y ventanas dibujadas).
// prompt no se para a esperar: devuelve la siguiente respuesta de la lista que le da la escena.
const enScript = t => t.replace(/</g, '\\u003c');
const ARNES = respuestas => `<script>(function () {
  var T = window.__tw = { eventos: [], respuestas: ${enScript(JSON.stringify(respuestas || []))}, k: 0, nuevo: null, actual: null };
  var texto = function (v) { if (typeof v === 'string') return v; if (v === undefined) return 'undefined'; if (v === null) return 'null';
    try { return typeof v === 'object' ? JSON.stringify(v) : String(v); } catch (e) { return String(v); } };
  var meter = function (e) { T.eventos.push(e); if (T.nuevo) { try { T.nuevo(e); } catch (x) {} } };
  var corto = function (f) { return String(f).split('/').pop(); };
  var origen = function () { var m = /((?:[\\w.-]+\\/)*[\\w.-]+\\.js):(\\d+):\\d+/.exec(String(new Error().stack || '').split('\\n').slice(2).join('\\n')); return m ? corto(m[1]) + ':' + m[2] : ''; };
  var log = function () { meter({ tipo: 'log', texto: Array.prototype.map.call(arguments, texto).join(' '), origen: origen() }); };
  console.log = log; console.info = log; console.warn = log; console.error = log;
  window.alert = function (t) { meter({ tipo: 'alert', texto: texto(t) }); };
  window.prompt = function (p) { var r = T.k < T.respuestas.length ? T.respuestas[T.k++] : null; meter({ tipo: 'prompt', texto: texto(p), respuesta: r }); return r; };
  window.confirm = function (t) { meter({ tipo: 'confirm', texto: texto(t), respuesta: true }); return true; };
  window.onerror = function (msg, src, linea) {
    var f = /\\.js$/.test(String(src)) ? String(src) : T.actual;
    meter({ tipo: 'error', texto: String(msg).replace("Failed to execute 'appendChild' on 'Node': ", ''), origen: f ? corto(f) + ':' + linea : '', fichero: f, linea: linea });
    return true;
  };
  // Un script enlazado: con defer espera a que esté leído todo el HTML; sin defer se ejecuta donde está la etiqueta
  T.script = function (nombre, codigo, defer) {
    var corre = function () {
      if (codigo === null) { meter({ tipo: 'error', texto: 'Failed to load resource: net::ERR_FILE_NOT_FOUND', origen: corto(nombre) + ':1', fichero: null }); return; }
      var s = document.createElement('script'); s.textContent = codigo + '\\n//# sourceURL=' + nombre;
      T.actual = nombre; (document.head || document.documentElement).appendChild(s); T.actual = null;
    };
    if (defer && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', corre); else corre();
  };
})();</` + `script>`;

// opc.scripts: ejecuta los <script src="…"> con el fichero de la carpeta; opc.respuestas: lo que se contesta a los prompt
export function paginaDe(codigo, nombre, leer = () => undefined, opc = {}) {
  let html = codigo;
  if (!/<meta\s+charset\s*=/i.test(html)) html = mojibake(html);
  const base = nombre && nombre.includes('/') ? nombre.slice(0, nombre.lastIndexOf('/') + 1) : '';
  if (opc.scripts) html = html.replace(/<script\b([^>]*)>[\s\S]*?<\/script>/gi, (m, at) => {
    const src = (at.match(/\bsrc\s*=\s*["']([^"']*)["']/i) || [])[1];
    if (src === undefined) return m;   // script interno: se ejecuta tal cual, donde está
    const js = leer(base + src);
    return `<script>__tw.script(${enScript(JSON.stringify(src))}, ${js === undefined ? 'null' : enScript(JSON.stringify(js))}, ${/\bdefer\b/i.test(at)})</` + `script>`;
  });
  // <link rel="stylesheet" href="…">: si el fichero existe (con la ruta exacta, mayúsculas incluidas), se mete su CSS;
  // si no, el navegador no carga nada y tampoco avisa
  html = html.replace(/<link\b[^>]*>/gi, m => {
    if (!/\brel\s*=\s*["']?stylesheet/i.test(m)) return m;
    const href = (m.match(/\bhref\s*=\s*["']([^"']*)["']/i) || [])[1];
    const css = href !== undefined ? leer(base + href) : undefined;
    return css === undefined ? '<!-- hoja no encontrada -->' : `<style data-hoja="${escH(href)}">${css.replace(/<\/style/gi, '')}</style>`;
  });
  html = html.replace(/(<img\b[^>]*?\bsrc=)(["'])([^"']*)\2/gi, (m, a, q, ruta) => activo(ruta) ? `${a}${q}${activo(ruta)}${q} data-ruta="${ruta}"` : m);
  html = html.replace(/<video\b([^>]*)>([\s\S]*?)<\/video>/gi, (m, at) => {
    const ancho = (at.match(/width=["']?(\d+)/) || [])[1] || 320;
    const ctrl = /\bcontrols\b/.test(at);
    return `<div class="tw-video" style="width:${ancho}px">${ctrl ? '<div class="tw-video-ctrl"><span>▶</span><span>⏸</span><i></i><span>🔊</span></div>' : '<div class="tw-video-sin">Vídeo sin botones: no se puede reproducir ni pausar</div>'}</div>`;
  });
  html = html.replace(/<iframe\b[^>]*src=["']([^"']*)["'][^>]*>\s*<\/iframe>/gi, (m, src) =>
    `<div class="tw-yt"><b>▶</b><span>${/youtube/.test(src) ? 'Vídeo de YouTube' : 'Página insertada'}</span></div>`);
  const css = `<style id="tw-base">
    html.tw-sem header, html.tw-sem nav, html.tw-sem main, html.tw-sem footer, html.tw-sem div { position: relative; outline: 3px dashed var(--c); outline-offset: 2px; margin: 10px 4px; padding: 14px 6px 4px; }
    html.tw-sem header { --c: #ff6a3d } html.tw-sem nav { --c: #4a86e8 } html.tw-sem main { --c: #3fbf6a } html.tw-sem footer { --c: #8b6fe0 } html.tw-sem div { --c: #9aa3b2 }
    html.tw-sem header::before, html.tw-sem nav::before, html.tw-sem main::before, html.tw-sem footer::before, html.tw-sem div::before {
      position: absolute; top: -11px; left: 6px; font: bold 12px Arial; color: #fff; background: var(--c); padding: 1px 7px; border-radius: 6px; }
    html.tw-sem header::before { content: 'header' } html.tw-sem nav::before { content: 'nav' } html.tw-sem main::before { content: 'main' } html.tw-sem footer::before { content: 'footer' } html.tw-sem div::before { content: 'div' }
    .tw-marca { outline: 4px solid #ffd23f !important; outline-offset: 3px; background: rgba(255,210,63,.25) !important; transition: outline .2s; }
    .tw-video { aspect-ratio: 16/9; background: #1d1b24 linear-gradient(135deg,#37405a,#1d1b24); border-radius: 6px; position: relative; color: #fff; font: 14px Arial; margin: 8px 0; max-width: 100%; }
    .tw-video-ctrl { position: absolute; left: 0; right: 0; bottom: 0; display: flex; gap: 10px; align-items: center; padding: 6px 10px; background: rgba(0,0,0,.55); }
    .tw-video-ctrl i { flex: 1; height: 4px; background: linear-gradient(90deg,#ff6a3d 30%,#777 30%); border-radius: 2px; }
    .tw-video-sin { position: absolute; inset: 0; display: grid; place-items: center; text-align: center; padding: 10px; color: #ffd23f; }
    .tw-yt { width: 320px; aspect-ratio: 16/9; background: #111; color: #fff; display: grid; place-items: center; border-radius: 8px; font: 14px Arial; margin: 8px 0; }
    .tw-yt b { width: 56px; height: 40px; border-radius: 10px; background: #e5484d; display: grid; place-items: center; font-size: 20px; }
  </style>`;
  const cabeza = css + (opc.scripts ? ARNES(opc.respuestas) : '');
  if (/<head[^>]*>/i.test(html)) html = html.replace(/<head[^>]*>/i, m => m + cabeza);
  else html = cabeza + html;
  return html;
}

// ---------- La vista ----------
export async function vistaEscena(cfg = CLASE_T2) {
  const PASOS = cfg.pasos, SESIONES = cfg.sesiones;
  /* --- Editor (VS Code de dibujos) --- */
  const explorador = h('ul.tw-arbol');
  const pestanasEd = h('div.tw-pestanas');
  const codigoEl = h('div.tw-codigo', { role: 'region', 'aria-label': 'Código' });
  const tituloVs = h('b', `${cfg.raiz} — Visual Studio Code`), raizEl = h('div.tw-exp-raiz', '▾ ' + cfg.raiz.toUpperCase());
  const vscode = h('section.tw-vscode', { 'aria-label': 'Visual Studio Code' },
    h('div.tw-titulo-ventana', h('span.tw-semaforo', h('i'), h('i'), h('i')), tituloVs),
    h('div.tw-vs-cuerpo',
      h('nav.tw-explorador', h('div.tw-exp-cab', 'EXPLORADOR'), raizEl, explorador),
      h('div.tw-vs-editor', pestanasEd, codigoEl)));

  /* --- Navegador --- */
  const navTitulo = h('span.tw-nav-tit', 'Nueva pestaña');
  const navUrl = h('div.tw-url', '');
  const navAncho = h('span.tw-ancho', { hidden: true });
  const iframe = h('iframe.tw-vista', { title: 'Vista del navegador', tabindex: '-1' });
  const vistaEl = h('div.tw-nav-vista');
  const devtools = h('div.tw-devtools', { hidden: true });
  const narrador = h('div.tw-narrador', { hidden: true });
  const ventanas = h('div.tw-ventanas');   // alert, prompt y confirm dibujados encima de la página
  const navegador = h('section.tw-navegador', { 'aria-label': 'Navegador' },
    h('div.tw-nav-pestanas', h('div.tw-nav-pestana', h('span.tw-favicon', '◆'), navTitulo)),
    h('div.tw-nav-barra', h('span', '←'), h('span', '→'), h('span.tw-recargar', '⟳'), navUrl, navAncho),
    vistaEl, devtools);
  vistaEl.append(iframe, narrador, ventanas);

  /* --- Lista de pasos, ratón, bocadillos y barra --- */
  const lista = h('ol.tw-lista');
  const pasosEl = h('aside.tw-pasos', { 'aria-label': 'Pasos' }, h('h2', 'Pasos'), lista);
  const raton = h('div.tw-raton', { 'aria-hidden': 'true' }, h('svg', {}));
  raton.innerHTML = '<svg viewBox="0 0 24 24" width="30" height="30"><path d="M3 2l17 10-8 1.6L8.6 21z" fill="#fff" stroke="#1d1b24" stroke-width="2" stroke-linejoin="round"/></svg>';
  const capa = h('div.am-burbujas');
  const cPaso = h('span.am-clase-paso'), cTitulo = h('h2'), cTexto = h('p');
  const bAnt = h('button.am-btn', { type: 'button', title: 'Flecha izquierda' }, '◀ Anterior');
  const bRep = h('button.am-btn', { type: 'button', title: 'Tecla R' }, '↻ Repetir');
  const bSig = h('button.am-btn.am-principal', { type: 'button', title: 'Flecha derecha o espacio' }, 'Siguiente ▶');
  const bMal = h('button.am-btn.am-peligro', { type: 'button', title: 'Tecla M' }, '¿Y si lo hago mal?');
  const bVel = h('button.am-btn', { type: 'button', title: 'Tecla L', 'aria-pressed': 'false' }, 'Velocidad: normal');
  const bClase = h('button.am-btn', { type: 'button', title: 'Pantalla completa' }, '⛶ Modo clase');
  const barra = h('div.tw-barra',
    h('div.am-clase-info', cPaso, cTitulo, cTexto),
    h('div.am-clase-controles', bAnt, bRep, bSig, bMal, bVel, bClase));
  const escena = h('div.am-escena.tw-escena', pasosEl, vscode, navegador, raton, capa, barra);
  const el = h('div.animado',
    h('div.am-cab', h('div', h('span.etiqueta', cfg.etiqueta), h('h1', cfg.h1), h('p.lead', cfg.lead))),
    escena,
    h('p.am-atajos', 'Con teclado o presentador: ', h('kbd', '→'), ' o ', h('kbd', 'espacio'), ' siguiente · ', h('kbd', '←'), ' anterior · ', h('kbd', 'P'), ' pausa (también → o espacio mientras se mueve) · ', h('kbd', 'R'), ' repetir · ', h('kbd', 'M'), ' error · ', h('kbd', 'L'), ' velocidad · ', h('kbd', 'F'), ' modo clase · ', h('kbd', 'Esc'), ' salir'));

  /* ---------- Estado ---------- */
  let E;                     // estado del sitio
  let hecho = 0, ocupado = false, generacion = 0, mensajeMal = null, clase = false, raf = 0, ro = null;
  const temporizadores = new Set();
  function estadoNuevo() {
    const e = { archivos: new Map(), carpetas: new Map(), abierto: null, pestanas: [], sinGuardar: new Set(), resalte: null, cursor: null,
      nav: { tipo: 'vacio', archivo: null, url: '', html: '' }, devtools: false, semantica: false, raiz: cfg.raiz, pantalla: null, panel: null,
      // clase de JavaScript: pestaña Consola de F12, respuestas a los prompt, si el último alert se queda a la vista y lo tecleado en la consola
      consola: false, respuestas: [], dejar: false, tecleado: [] };
    if (cfg.inicial) cfg.inicial(e);
    return e;
  }
  const base = n => n.split('/').pop();
  const icono = n => /\.html?$/.test(n) ? '.html' : /\.css$/.test(n) ? '.css' : /\.js$/.test(n) ? '.js' : '';

  /* ---------- Pintar ---------- */
  function pintarExplorador() {
    tituloVs.textContent = `${E.raiz} — Visual Studio Code`; raizEl.textContent = '▾ ' + E.raiz.toUpperCase();
    const filas = [];
    for (const [c, ficheros] of E.carpetas) {
      filas.push(h('li.carpeta', '▾ ' + c));
      ficheros.forEach(f => filas.push(h('li.fichero.sub' + (f.endsWith('.png') ? '.img' : '.otro'), f)));
      // los ficheros que se crean dentro de la carpeta (css/estilos.css) se editan como los demás
      for (const n of E.archivos.keys()) if (n.startsWith(c + '/'))
        filas.push(h('li.fichero.sub' + (n === E.abierto ? '.activo' : '') + icono(n), { 'data-ruta': n }, base(n)));
    }
    for (const n of E.archivos.keys()) if (!n.includes('/')) filas.push(h('li.fichero' + (n === E.abierto ? '.activo' : '') + icono(n), { 'data-ruta': n }, n));
    explorador.replaceChildren(...filas);
  }
  function pintarPestanas() {
    pestanasEd.replaceChildren(...E.pestanas.map(n => h('span.tw-pest' + (n === E.abierto ? '.activa' : ''),
      h('i.ico' + icono(n)), base(n), E.sinGuardar.has(n) ? h('b.punto', '●') : h('b.x', '×'))));
  }
  function pintarCodigo() {
    const txt = E.abierto ? E.archivos.get(E.abierto) || '' : '';
    if (!E.abierto) { codigoEl.replaceChildren(h('div.tw-vacio', 'Abre una carpeta para empezar')); return; }
    const lineas = txt.split('\n');
    const [r0, r1] = E.resalte || [-1, -1];
    let pos = 0;
    const filas = lineas.map((l, i) => {
      const ini = pos, fin = pos + l.length; pos = fin + 1;
      const marcada = E.resalte && fin >= r0 && ini < r1 && !(ini === r1);
      const d = h('div.tw-linea' + (marcada ? '.nueva' : ''), h('span.n', String(i + 1)));
      const c = h('span.t'); c.innerHTML = (/\.css$/.test(E.abierto) ? resaltarCss(l) : /\.js$/.test(E.abierto) ? resaltarJs(l) : resaltar(l)) || ' ';
      d.append(c);
      if (E.cursor !== null && E.cursor >= ini && E.cursor <= fin) d.classList.add('cursor');
      return d;
    });
    codigoEl.replaceChildren(...filas);
    const act = codigoEl.querySelector('.cursor') || codigoEl.querySelector('.nueva');
    if (act && !velocidad.instantaneo) {
      const top = act.offsetTop - codigoEl.clientHeight / 2;
      codigoEl.scrollTop = Math.max(0, top);
    }
  }
  function pintarTodo() { pintarExplorador(); pintarPestanas(); pintarCodigo(); pintarNavegador(); pintarDevtools(); }

  // El navegador
  let htmlCargado = null, cargando = null;
  function pintarNavegador() {
    const n = E.nav;
    let html = '';
    if (n.tipo === 'archivo') {
      const cod = E.archivos.get(n.archivo);
      if (cod === undefined) html = pagina404(n.archivo);
      else if (!/\.html?$/.test(n.archivo)) html = `<pre style="font:14px monospace;white-space:pre-wrap;margin:10px">${escH(cod)}</pre>`;
      else html = paginaDe(cod, n.archivo, ruta => E.archivos.get(ruta), cfg.scripts ? { scripts: true, respuestas: E.respuestas } : {});
      navUrl.textContent = !n.archivo ? '' : n.servidor ? `https://lucia.ejemplo.es/${n.archivo}` : `file:///C:/Users/Lucia/Documents/${E.raiz}/${n.archivo}`;
    } else if (n.tipo === 'html') { html = n.html; navUrl.textContent = n.url; }
    else { html = '<body style="margin:0;background:#fff"></body>'; navUrl.textContent = ''; }
    if (html !== htmlCargado) {
      htmlCargado = html;
      cargando = new Promise(res => { iframe.onload = () => { prepararVista(); res(); }; });
      iframe.srcdoc = html;
    }
    ajustarPantalla(html);
  }
  // Ancho de la pantalla que se simula. Sin nada: el del hueco del navegador. 'escritorio': 1100 px reducidos para que
  // quepan. 'movil': 380 px; y si la página no tiene la etiqueta viewport, el móvil la dibuja a 980 px y la encoge,
  // como hacen los móviles de verdad.
  const ESCRITORIO = 1100, MOVIL = 380, SIN_VIEWPORT = 980;
  let ultimoHtml = '';
  function ajustarPantalla(html = ultimoHtml) {
    ultimoHtml = html;
    const modo = E.pantalla;
    vistaEl.classList.toggle('movil', modo === 'movil');
    navAncho.hidden = !modo;
    if (!modo) { iframe.style.cssText = ''; return; }
    const cw = vistaEl.clientWidth, ch = vistaEl.clientHeight;
    if (!cw || !ch) return;
    if (modo === 'escritorio') {
      const k = Math.min(1, cw / ESCRITORIO);
      iframe.style.cssText = `position:absolute;left:0;top:0;width:${ESCRITORIO}px;height:${ch / k}px;transform:scale(${k});transform-origin:0 0`;
      navAncho.textContent = `🖥 Escritorio · ${ESCRITORIO} px`;
    } else {
      const viewport = /<meta\s+name=["']viewport["']/i.test(html);
      const virtual = viewport ? MOVIL : SIN_VIEWPORT;
      const marco = Math.min(MOVIL, cw - 24), k = marco / virtual;
      iframe.style.cssText = `position:absolute;left:${(cw - marco) / 2}px;top:0;width:${virtual}px;height:${ch / k}px;transform:scale(${k});transform-origin:0 0`;
      navAncho.textContent = `📱 Móvil · ${MOVIL} px` + (viewport ? '' : ' · sin viewport');
    }
  }
  function prepararVista() {
    const d = iframe.contentDocument;
    if (!d) return;
    if (E.semantica) d.documentElement.classList.add('tw-sem');
    // Scripts: lo que ha apuntado el arnés al cargar. Si un paso se está viendo a velocidad normal, lo irá enseñando
    // reproducir(); si no (salto de paso o página abierta a mano), se enseña todo de golpe.
    const T = iframe.contentWindow && iframe.contentWindow.__tw;
    registro = T ? T.eventos : []; mostrados = 0; reproduciendo = false; ventanas.replaceChildren();
    if (T) T.nuevo = alEvento;
    if (!(ocupado && !velocidad.instantaneo)) {
      for (const c of E.tecleado) evaluarEnConsola(c);
      mostrados = registro.length;
      const ultimo = registro[registro.length - 1];
      if (E.dejar && ultimo && ultimo.tipo === 'alert') ventanas.append(ventana(ultimo));
    }
    if (E.panel || E.consola) pintarDevtools();
    const t = d.title && d.title.trim();
    navTitulo.textContent = E.nav.tipo === 'archivo' ? (t || E.nav.archivo || 'Sin título') : (t || E.nav.url);
    // enlaces y formularios: los gestiona la escena (así funcionan sin servidor)
    d.addEventListener('click', ev => {
      const a = ev.target.closest && ev.target.closest('a[href]');
      if (!a) return;
      ev.preventDefault();
      const href = a.getAttribute('href');
      if (/^(https?:)?\/\//.test(href)) burbuja(`Se abriría ${href}${a.target === '_blank' ? ' en una pestaña nueva' : ''}`, { el: a, doc: true });
      else if (/^mailto:/.test(href)) burbuja('Se abriría el programa de correo', { el: a, doc: true });
      else if (href.startsWith('#')) {}
      else { E.nav = { tipo: 'archivo', archivo: decodeURI(href) }; pintarNavegador(); pintarDevtools(); }
    });
    // El formulario: primero lo ve el script de la página; si no cancela el envío, lo «envía» la escena
    d.addEventListener('submit', ev => { if (ev.defaultPrevented) { enviado = false; return; } ev.preventDefault(); enviado = enviarFormulario(ev.target); });
  }
  function pagina404(ruta) {
    return `<body style="font:16px Arial;margin:30px;color:#333"><h1 style="font-size:22px">No se puede acceder a este archivo</h1><p>Es posible que se haya movido, editado o eliminado.</p><p style="color:#888">ERR_FILE_NOT_FOUND · ${escH(String(ruta || ''))}</p></body>`;
  }
  let enviado = false;
  // La validación de HTML5 (required): va antes que el evento submit, como en el navegador
  function faltaAlgo(form) {
    for (const c of form.elements) {
      if (c.required && ((c.type === 'checkbox' && !c.checked) || (c.type !== 'checkbox' && !c.value))) {
        burbuja(c.type === 'checkbox' ? 'Marca esta casilla si quieres continuar' : 'Completa este campo', { el: c, doc: true }, 'peligro');
        return true;
      }
    }
    return false;
  }
  function enviarFormulario(form) {
    if (faltaAlgo(form)) return false;
    const datos = [...new FormData(form).entries()];
    E.nav = { tipo: 'html', url: 'servidor-del-instituto.es/enviar', html: `<body style="font:16px Arial;margin:24px"><h2 style="font-size:20px">Datos que han llegado al servidor</h2>
      <table style="border-collapse:collapse">${datos.map(([k, v]) => `<tr><td style="border:1px solid #bbb;padding:4px 10px"><b>${escH(k)}</b></td><td style="border:1px solid #bbb;padding:4px 10px">${escH(String(v))}</td></tr>`).join('')}</table>
      <p style="color:#666;margin-top:14px">Los campos sin <b>name</b> no aparecen: no se envían.</p></body>` };
    pintarNavegador();
    return true;
  }
  const vistaLista = () => cargando || Promise.resolve();

  // DevTools (F12): el árbol de elementos del fichero que se ve
  function pintarDevtools() {
    devtools.hidden = !E.devtools;
    navegador.classList.toggle('con-devtools', E.devtools);
    if (!E.devtools) return;
    // Un panel a medida (Estilos, Calculado…), hecho por el paso con lo que hay de verdad en la vista
    if (E.panel) { devtools.replaceChildren(E.panel(iframe.contentDocument, h)); return; }
    if (E.consola) { pintarConsola(); return; }
    const cod = E.nav.tipo === 'archivo' ? E.archivos.get(E.nav.archivo) || '' : '';
    let prof = 0;
    const filas = [];
    for (const t of trocear(cod)) {
      if (t.tipo === 'apertura') {
        const at = Object.entries(t.attrs).map(([k, v]) => ` <span class="c-atr">${k}</span>${v.sinValor ? '' : `=<span class="c-val">"${escH(v.valor)}"</span>`}`).join('');
        const f = h('div.tw-dt-fila', { style: `padding-left:${8 + prof * 14}px`, 'data-linea': t.linea });
        f.innerHTML = `<span class="c-pun">&lt;</span><span class="c-eti">${t.nombre}</span>${at}<span class="c-pun">&gt;</span>`;
        filas.push(f);
        if (!VACIOS.has(t.nombre) && !t.autocierre) prof++;
      } else if (t.tipo === 'cierre') prof = Math.max(0, prof - 1);
      else if (t.tipo === 'texto' && t.texto.trim()) {
        const f = h('div.tw-dt-fila.txt', { style: `padding-left:${8 + prof * 14}px` }, '"' + t.texto.trim().slice(0, 40) + '"');
        filas.push(f);
      }
    }
    devtools.replaceChildren(h('div.tw-dt-tabs', h('b', 'Elementos'), h('span', 'Consola'), h('span', 'Red')), h('div.tw-dt-arbol', filas));
  }

  /* ---------- Scripts: consola de F12 y ventanas de alert y prompt ---------- */
  let registro = [], mostrados = 0, reproduciendo = false, tecleando = '';
  const esVentana = e => e.tipo === 'alert' || e.tipo === 'prompt' || e.tipo === 'confirm';
  function pintarConsola() {
    const filas = registro.slice(0, mostrados).filter(e => !esVentana(e)).map(e =>
      h('div.tw-con-fila.' + e.tipo, h('span.s', e.tipo === 'entrada' ? '>' : e.tipo === 'salida' ? '<' : e.tipo === 'error' ? '✕' : ''), h('span.t', e.texto), e.origen ? h('span.o', e.origen) : null));
    const caja = h('div.tw-consola', filas, h('div.tw-con-fila.entrada.viva', h('span.s', '>'), h('span.t', tecleando), h('i.tw-con-cursor')));
    devtools.replaceChildren(h('div.tw-dt-tabs', h('span', 'Elementos'), h('b', 'Consola'), h('span', 'Red')), caja);
    caja.scrollTop = caja.scrollHeight;
  }
  const repintarConsola = () => { if (E.devtools && E.consola && !E.panel) pintarConsola(); };
  // Como responde la consola de Chrome a lo que se escribe en ella: los textos, entre comillas
  const comoConsola = v => typeof v === 'string' ? `'${v}'` : v === undefined ? 'undefined' : v === null ? 'null' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  function evaluarEnConsola(codigo) {
    let r, tipo = 'salida';
    try { r = comoConsola(iframe.contentWindow.eval(codigo)); } catch (e) { r = `Uncaught ${e.name}: ${e.message}`; tipo = 'error'; }
    registro.push({ tipo: 'entrada', texto: codigo }, { tipo, texto: r });
  }
  // Una ventana de las que abre la página. alCerrar la llama su botón (también a mano).
  function ventana(ev) {
    const campo = ev.tipo === 'prompt' ? h('div.tw-ven-campo') : null;
    const cerrar = () => { v.remove(); };
    const aceptar = h('button.tw-ven-ok', { type: 'button', onclick: cerrar }, 'Aceptar');
    const cancelar = ev.tipo === 'alert' ? null : h('button.tw-ven-no', { type: 'button', onclick: cerrar }, 'Cancelar');
    const v = h('div.tw-ventana', { role: 'dialog', 'aria-label': 'Ventana de la página' }, h('b', 'Esta página dice'), h('p', ev.texto), campo, h('div.tw-ven-botones', aceptar, cancelar));
    v.campo = campo; v.aceptar = aceptar; v.cancelar = cancelar;
    return v;
  }
  // Algo nuevo después de cargar (un clic que escribe en la consola o abre un alert). Si un paso está en marcha, lo
  // enseña él con reproducir(); si alguien toca la página a mano, sale al momento.
  function alEvento() {
    if (reproduciendo || (ocupado && !velocidad.instantaneo)) return;
    while (mostrados < registro.length) { const ev = registro[mostrados++]; if (esVentana(ev)) ventanas.append(ventana(ev)); }
    repintarConsola();
  }
  // Enseña, en orden, lo que el script ha hecho desde la última vez: líneas de consola de una en una y ventanas que se
  // contestan solas. Con dejar, un alert que sea lo último se queda abierto hasta el paso siguiente.
  // Con prisa, las preguntas (prompt) pasan rápido: para los pasos en los que ya se han visto despacio.
  async function reproducir({ dejar = false, prisa = false } = {}) {
    if (velocidad.instantaneo) { mostrados = registro.length; return; }
    await vistaLista();
    reproduciendo = true;
    while (mostrados < registro.length) {
      const ev = registro[mostrados];
      if (!esVentana(ev)) { mostrados++; repintarConsola(); await esperar(ev.tipo === 'error' ? 900 : 260); continue; }
      const v = ventana(ev); ventanas.append(v);
      if (ev.tipo === 'prompt' && ev.respuesta !== null) {
        const k = prisa ? 0.3 : 1, r = String(ev.respuesta);
        await esperar(700 * k);
        await animar(Math.min(900, 200 + r.length * 90) * k, t => { v.campo.textContent = r.slice(0, Math.round(r.length * t)); }, ease.lineal);
        await esperar(450 * k);
      } else await esperar(1700);
      mostrados++;
      if (dejar && ev.tipo === 'alert' && mostrados === registro.length) break;
      await clic({ dom: ev.tipo === 'prompt' && ev.respuesta === null ? v.cancelar : v.aceptar });
      v.remove(); await esperar(300);
    }
    reproduciendo = false; repintarConsola();
  }

  /* ---------- Efectos ---------- */
  function despues(ms, fn) { const t = enReloj(ms, () => { temporizadores.delete(t); fn(); }); temporizadores.add(t); }
  // Coordenadas (dentro de la escena) de algo: {linea}, {css, i}, {el, doc}, 'pestana', 'url', 'explorador'
  function punto(o) {
    const base = escena.getBoundingClientRect();
    let r;
    if (o === 'pestana') r = navTitulo.getBoundingClientRect();
    else if (o === 'url') r = navUrl.getBoundingClientRect();
    else if (o === 'explorador') r = explorador.getBoundingClientRect();
    else if (o.linea) { const l = codigoEl.children[o.linea - 1]; r = l ? l.getBoundingClientRect() : codigoEl.getBoundingClientRect(); if (l) r = { left: r.left + 40, top: r.top, width: Math.min(260, r.width - 60), height: r.height }; }
    else if (o.css || o.el) {
      const d = iframe.contentDocument;
      const e = o.el || (d && d.querySelectorAll(o.css)[o.i || 0]);
      if (!e) return { x: base.width * 0.7, y: base.height * 0.3 };
      const f = iframe.getBoundingClientRect(), q = e.getBoundingClientRect();
      const k = iframe.offsetWidth ? f.width / iframe.offsetWidth : 1;   // la vista puede ir encogida (escritorio o móvil)
      r = { left: f.left + q.left * k, top: f.top + q.top * k, width: q.width * k, height: q.height * k };
      if (r.top < f.top) r.top = f.top + 10;
      if (r.top > f.bottom - 10) r.top = f.bottom - 30;
    } else if (o.dom) r = o.dom.getBoundingClientRect();
    if (!r) return { x: base.width / 2, y: base.height / 2 };
    return { x: r.left - base.left + Math.min(r.width, 300) / 2, y: r.top - base.top };
  }
  function burbuja(texto, donde, tipo = '', ms = 2600) {
    if (velocidad.instantaneo) return;
    const p = punto(donde);
    const b = h('div.am-burbuja' + (tipo ? '.' + tipo : ''), h('span', texto));
    b.style.transform = `translate(${Math.max(120, Math.min(escena.clientWidth - 120, p.x))}px, ${Math.max(40, p.y - 4)}px)`;
    capa.append(b);
    despues(ms * velocidad.factor, () => b.remove());
  }
  function marcar(donde, ms = 1800) {
    if (velocidad.instantaneo) return;
    const d = iframe.contentDocument;
    const els = donde.css ? [...(d ? d.querySelectorAll(donde.css) : [])] : donde.el ? [donde.el] : [];
    els.forEach(e => e.classList.add('tw-marca'));
    despues(ms * velocidad.factor, () => els.forEach(e => e.classList.remove('tw-marca')));
  }
  async function moverRaton(donde, ms = 700) {
    if (velocidad.instantaneo) return;
    const p = punto(donde);
    const x0 = parseFloat(raton.dataset.x || escena.clientWidth * 0.6), y0 = parseFloat(raton.dataset.y || escena.clientHeight * 0.6);
    const x1 = p.x, y1 = p.y + 10;
    raton.classList.add('visible');
    await animar(ms, t => {
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * 30;
      raton.style.transform = `translate(${x}px, ${y}px)`;
      raton.dataset.x = x; raton.dataset.y = y;
    });
  }
  async function clic(donde) {
    if (velocidad.instantaneo) return;
    await moverRaton(donde);
    raton.classList.remove('clic'); void raton.offsetWidth; raton.classList.add('clic');
    await esperar(180);
  }
  function confeti() {
    if (velocidad.instantaneo) return;
    for (let i = 0; i < 60; i++) {
      const c = h('i.tw-confeti');
      c.style.left = Math.random() * 100 + '%';
      c.style.background = ['#ff6a3d', '#ffd23f', '#4a86e8', '#3fbf6a', '#8b6fe0'][i % 5];
      c.style.animationDelay = Math.random() * 0.6 + 's';
      capa.append(c);
      despues(3200, () => c.remove());
    }
  }

  /* ---------- Edición de ficheros ---------- */
  const ctx = {
    get E() { return E; },
    get iframe() { return iframe; },
    burbuja, marcar, confeti,
    raton: moverRaton, clic,
    esperar,
    validar,
    get rapido() { return velocidad.instantaneo; },
    vistaLista,
    lineaDe(nombre, texto, desde = 0) {
      const c = E.archivos.get(nombre) || '';
      const i = c.indexOf(texto, desde);
      return i < 0 ? 1 : c.slice(0, i).split('\n').length;
    },
    async carpeta(nombre, ficheros = []) {
      E.carpetas.set(nombre, ficheros.slice());
      pintarExplorador();
      if (!velocidad.instantaneo) { explorador.lastElementChild?.classList.add('aparece'); await esperar(400); }
    },
    async nuevo(nombre, contenido = '') {
      E.archivos.set(nombre, contenido);
      if (!E.pestanas.includes(nombre)) E.pestanas.push(nombre);
      E.abierto = nombre; E.resalte = null; E.cursor = 0;
      pintarExplorador(); pintarPestanas(); pintarCodigo();
      if (!velocidad.instantaneo) { [...explorador.children].find(li => li.dataset.ruta === nombre)?.classList.add('aparece'); await esperar(500); }
    },
    async abrir(nombre) {
      if (!E.pestanas.includes(nombre)) E.pestanas.push(nombre);
      E.abierto = nombre; E.resalte = null; E.cursor = null;
      pintarExplorador(); pintarPestanas(); pintarCodigo();
      if (!velocidad.instantaneo) await esperar(300);
    },
    async renombrar(viejo, nuevo) {
      const c = E.archivos.get(viejo);
      const m = new Map(); for (const [k, v] of E.archivos) m.set(k === viejo ? nuevo : k, v); E.archivos = m;
      E.pestanas = E.pestanas.map(p => p === viejo ? nuevo : p);
      if (E.abierto === viejo) E.abierto = nuevo;
      void c; pintarExplorador(); pintarPestanas();
    },
    // Escribe texto (con animación de tecleo) después del ancla, o al final si no hay ancla
    async escribir(nombre, ancla, texto, { antes = false, ms } = {}) {
      if (E.abierto !== nombre) await ctx.abrir(nombre);
      const c = E.archivos.get(nombre) || '';
      let pos = c.length;
      if (ancla !== null && ancla !== undefined) {
        const i = c.indexOf(ancla);
        if (i < 0) throw new Error(`No encuentro «${ancla}» en ${nombre}`);
        pos = antes ? i : i + ancla.length;
      }
      const a = c.slice(0, pos), b = c.slice(pos);
      E.sinGuardar.add(nombre); pintarPestanas();
      const dur = ms || Math.min(1800, 260 + texto.length * 14);
      await animar(dur, t => {
        const k = Math.round(texto.length * t);
        E.archivos.set(nombre, a + texto.slice(0, k) + b);
        E.resalte = [pos, pos + k]; E.cursor = pos + k;
        pintarCodigo();
      }, ease.lineal);
      E.resalte = [pos, pos + texto.length];
      pintarCodigo();
      return { linea: a.split('\n').length };
    },
    // Cambia un trozo: lo selecciona, lo borra y escribe el nuevo
    async cambiar(nombre, viejo, nuevo) {
      if (E.abierto !== nombre) await ctx.abrir(nombre);
      const c = E.archivos.get(nombre);
      const i = c.indexOf(viejo);
      if (i < 0) throw new Error(`No encuentro «${viejo}» en ${nombre}`);
      E.resalte = [i, i + viejo.length]; E.cursor = i; pintarCodigo();
      if (!velocidad.instantaneo) { codigoEl.querySelectorAll('.nueva').forEach(x => x.classList.add('seleccion')); await esperar(450); }
      E.archivos.set(nombre, c.slice(0, i) + c.slice(i + viejo.length));
      E.resalte = null; pintarCodigo();
      const base = E.archivos.get(nombre);
      const a = base.slice(0, i), b = base.slice(i);
      E.sinGuardar.add(nombre); pintarPestanas();
      await animar(Math.min(1400, 200 + nuevo.length * 16), t => {
        const k = Math.round(nuevo.length * t);
        E.archivos.set(nombre, a + nuevo.slice(0, k) + b);
        E.resalte = [i, i + k]; E.cursor = i + k; pintarCodigo();
      }, ease.lineal);
      return { linea: a.split('\n').length };
    },
    // Pega de golpe (Emmet ! + Tab, copiar y pegar)
    async pegar(nombre, ancla, texto, { antes = false } = {}) {
      if (E.abierto !== nombre) await ctx.abrir(nombre);
      const c = E.archivos.get(nombre) || '';
      let pos = c.length;
      if (ancla !== null && ancla !== undefined) { const i = c.indexOf(ancla); if (i < 0) throw new Error(`No encuentro «${ancla}»`); pos = antes ? i : i + ancla.length; }
      E.archivos.set(nombre, c.slice(0, pos) + texto + c.slice(pos));
      E.resalte = [pos, pos + texto.length]; E.cursor = pos + texto.length; E.sinGuardar.add(nombre);
      pintarPestanas(); pintarCodigo();
      if (!velocidad.instantaneo) await esperar(500);
    },
    // Sustituye el contenido sin animación (para preparar un error y luego deshacerlo)
    poner(nombre, contenido) { E.archivos.set(nombre, contenido); if (E.abierto === nombre) pintarCodigo(); },
    async guardar() {
      if (!velocidad.instantaneo) { burbuja('Ctrl + S', { dom: pestanasEd }, '', 1400); await esperar(350); }
      E.sinGuardar.clear(); E.resalte = null; E.cursor = null; pintarPestanas(); pintarCodigo();
    },
    // El navegador abre (o recarga, F5) un fichero
    async ver(nombre, { servidor = false, dejar = false, prisa = false } = {}) {
      E.nav = { tipo: 'archivo', archivo: nombre, servidor };
      E.dejar = dejar; E.tecleado = [];
      htmlCargado = null; ventanas.replaceChildren();
      if (!velocidad.instantaneo) navegador.classList.add('recargando');
      pintarNavegador(); pintarDevtools();
      if (!velocidad.instantaneo) { await vistaLista(); await esperar(250); navegador.classList.remove('recargando'); await reproducir({ dejar, prisa }); }
    },
    /* --- Clase de JavaScript --- */
    // Abre (o cierra) F12 por la pestaña Consola
    consola(on = true) { E.consola = on; E.panel = null; E.devtools = on; pintarDevtools(); },
    // Lo que contestará el usuario a los prompt de la próxima carga
    responder(lista) { E.respuestas = lista.map(String); },
    reproducir,
    // Escribe una orden en la consola y pulsa Intro
    async teclear(codigo) {
      E.tecleado.push(codigo);
      if (velocidad.instantaneo) return;
      await vistaLista();
      await animar(Math.min(1400, 300 + codigo.length * 70), t => { tecleando = codigo.slice(0, Math.round(codigo.length * t)); repintarConsola(); }, ease.lineal);
      await esperar(350);
      tecleando = ''; evaluarEnConsola(codigo); mostrados = registro.length; repintarConsola();
      await esperar(500);
    },
    // Pulsa de verdad un elemento de la página (se ejecutan sus eventos) y enseña lo que provoque
    async pulsar(css, i = 0) {
      if (velocidad.instantaneo) return;
      const e = iframe.contentDocument?.querySelectorAll(css)[i];
      if (!e) return;
      await clic({ el: e, doc: true });
      e.click();
      await esperar(250);
      await reproducir();
    },
    // Escribe en un campo de la página, letra a letra, con su evento input
    async teclearEn(css, texto) {
      const e = iframe.contentDocument?.querySelector(css);
      if (!e) return;
      const pon = v => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
      if (velocidad.instantaneo) { pon(texto); return; }
      await clic({ el: e, doc: true });
      e.classList.add('tw-marca');
      await animar(Math.min(1600, 250 + texto.length * 110), t => { const v = texto.slice(0, Math.round(texto.length * t)); if (v !== e.value) pon(v); }, ease.lineal);
      if (e.value !== texto) pon(texto);
      await esperar(300);
      e.classList.remove('tw-marca');
      await reproducir();
    },
    // Marca una casilla de la página
    async casilla(css) {
      const e = iframe.contentDocument?.querySelector(css);
      if (!e) return;
      if (!velocidad.instantaneo) await clic({ el: e, doc: true });
      e.checked = true; e.dispatchEvent(new Event('change', { bubbles: true }));
    },
    // El panel de F12, para señalarlo con un bocadillo: { dom: ctx.f12 }
    get f12() { return devtools; },
    // Lleva la página hasta un elemento (sin mover la página de fuera)
    async irA(css, i = 0) {
      const d = iframe.contentDocument, e = d && d.querySelectorAll(css)[i], s = d && d.scrollingElement;
      if (!e || !s) return;
      const r = e.getBoundingClientRect(), alto = iframe.contentWindow.innerHeight;
      const destino = Math.max(0, s.scrollTop + r.top - Math.max(20, (alto - r.height) / 2));
      if (velocidad.instantaneo) { s.scrollTop = destino; return; }
      const de = s.scrollTop;
      await animar(450, t => { s.scrollTop = de + (destino - de) * t; });
    },
    // Cierra con el ratón la ventana (alert) que se haya quedado abierta
    async aceptar() {
      const v = ventanas.lastElementChild;
      if (!v) return;
      if (!velocidad.instantaneo) await clic({ dom: v.aceptar });
      v.remove(); E.dejar = false;
    },
    async verHtml(url, html) {
      E.nav = { tipo: 'html', url, html };
      pintarNavegador(); pintarDevtools();
      if (!velocidad.instantaneo) await vistaLista();
    },
    semantica(on) { E.semantica = on; const d = iframe.contentDocument; if (d) d.documentElement.classList.toggle('tw-sem', on); },
    devtools(on) { E.devtools = on; pintarDevtools(); },
    async inspeccionar(i) {
      if (velocidad.instantaneo) return;
      const f = devtools.querySelectorAll('.tw-dt-fila')[i];
      if (!f) return;
      await moverRaton({ dom: f });
      f.classList.add('hover');
      despues(1600, () => f.classList.remove('hover'));
    },
    async narrar(frases) {
      if (velocidad.instantaneo) return;
      narrador.hidden = false;
      for (const [texto, donde] of frases) {
        narrador.replaceChildren(h('b', '🔊 Narrador'), h('span', texto));
        if (donde) marcar(donde, 1200);
        await esperar(1300);
      }
      await esperar(500);
      narrador.hidden = true;
    },
    // Cambia el nombre de la carpeta abierta (copiar web-t2 como web-t3)
    raiz(nombre) { E.raiz = nombre; pintarExplorador(); },
    // Pantalla simulada: null, 'escritorio' o 'movil'
    async pantalla(modo) {
      E.pantalla = modo; ajustarPantalla();
      if (!velocidad.instantaneo) { navegador.classList.add('recargando'); await esperar(450); navegador.classList.remove('recargando'); }
    },
    // Herramientas F12 con un panel a medida: fn(doc, h) devuelve el contenido
    panel(fn) { E.panel = fn; E.devtools = !!fn; pintarDevtools(); },
    // Señala un trozo del código sin cambiarlo
    async senalar(nombre, texto) {
      if (E.abierto !== nombre) await ctx.abrir(nombre);
      const c = E.archivos.get(nombre) || '', i = c.indexOf(texto);
      if (i < 0) throw new Error(`No encuentro «${texto}» en ${nombre}`);
      E.resalte = [i, i + texto.length]; E.cursor = i; pintarCodigo();
      if (!velocidad.instantaneo) await esperar(600);
    },
    // Pasa el ratón por encima de un elemento de la vista: se aplican sus reglas :hover
    async hover(css, i = 0, ms = 2200) {
      if (velocidad.instantaneo) return;
      const d = iframe.contentDocument, e = d && d.querySelectorAll(css)[i];
      if (!e) return;
      for (const hoja of d.styleSheets) {
        let reglas; try { reglas = [...hoja.cssRules]; } catch (x) { continue; }
        for (const r of reglas) if (r.selectorText && r.selectorText.includes(':hover')) {
          try { hoja.insertRule(r.cssText.replace(/:hover/g, '.tw-hover'), hoja.cssRules.length); } catch (x) {}
        }
      }
      await moverRaton({ el: e, doc: true });
      e.classList.add('tw-hover');
      despues(ms * velocidad.factor, () => e.classList.remove('tw-hover'));
      await esperar(ms * 0.6);
    },
    // Simula enviar el formulario de la vista
    // Como pulsar el botón de enviar: validación de HTML5, evento submit (lo puede cancelar el script) y envío
    enviar() {
      const f = iframe.contentDocument?.querySelector('form');
      if (!f || faltaAlgo(f)) return false;
      enviado = false;
      f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      return enviado;
    },
    doc: () => iframe.contentDocument,
  };

  /* ---------- Pasos ---------- */
  async function construir(n) {
    const mia = ++generacion;
    cancelarAnimaciones();
    capa.replaceChildren(); raton.classList.remove('visible'); narrador.hidden = true; ventanas.replaceChildren(); tecleando = '';
    E = estadoNuevo();
    ocupado = true;
    // igual que al avanzar paso a paso: lo que deja a la vista un paso (F12, cajas semánticas) se quita al hacer el siguiente
    await alMomento(async () => { for (let i = 0; i < n; i++) { if (i) { E.semantica = false; E.devtools = false; E.panel = null; E.consola = false; E.dejar = false; } await PASOS[i].hacer(ctx); } });
    if (mia !== generacion) return false;
    E.resalte = null; E.cursor = null;
    hecho = n; ocupado = false; enCurso = null; sinPausa();
    pintarTodo();
    if (n > 0 && PASOS[n - 1].alVer) PASOS[n - 1].alVer(ctx);
    pendiente = n > 0 && !!PASOS[n - 1].quitar; quitado = false;
    refrescar();
    return true;
  }
  // La barra enseña el paso que se está viendo (el que se acaba de hacer) hasta que se pulse Siguiente.
  let enCurso = null, fin = false;
  // pendiente: el paso que se ve tiene una segunda parte (p. ej. quitar las cajas semánticas) que se hace con Siguiente
  let pendiente = false, quitado = false;
  const visto = () => (enCurso !== null ? enCurso : hecho - 1);
  async function hacerPaso(i) {
    if (ocupado) return;
    const mia = generacion;
    ocupado = true; mensajeMal = null; enCurso = i; fin = false; pendiente = false; quitado = false; refrescar();
    // lo que se quedó a la vista en el paso anterior (cajas semánticas, F12) se quita al avanzar
    if (E.semantica) ctx.semantica(false);
    if (E.devtools) { E.panel = null; E.consola = false; ctx.devtools(false); }
    ventanas.replaceChildren(); E.dejar = false;
    try { await PASOS[i].hacer(ctx); } catch (e) { console.error(e); }
    if (mia !== generacion) return;
    raton.classList.remove('visible');
    hecho = i + 1; ocupado = false; enCurso = null; sinPausa();
    pendiente = !!PASOS[i].quitar;
    refrescar();
  }
  // «¿Y si lo hago mal?» del paso que se está viendo: se deshace, se hace mal y se vuelve a dejar bien.
  async function verMal() {
    const i = hecho - 1, p = PASOS[i];
    if (ocupado || fin || !p || !p.mal) return;
    if (!(await construir(i))) return;
    const mia = generacion;
    ocupado = true; mensajeMal = p; enCurso = i; refrescar();
    // como al avanzar: lo que dejó a la vista el paso anterior (F12, cajas semánticas) se quita
    if (E.semantica) ctx.semantica(false);
    if (E.devtools) { E.panel = null; E.consola = false; ctx.devtools(false); }
    ventanas.replaceChildren(); E.dejar = false;
    try { await p.mal(ctx); escena.dataset.mal = 'visto'; await esperar(1500); } catch (e) { console.error(e); }
    delete escena.dataset.mal;
    if (mia !== generacion) return;
    enCurso = null;
    await construir(i + 1);
    mensajeMal = p; refrescar();
  }
  // Pausa en mitad de un paso: Siguiente (o la flecha, el espacio o el presentador) para y sigue.
  function alternarPausa() {
    if (!ocupado) return;
    pausar(!velocidad.pausado);
    escena.classList.toggle('pausada', velocidad.pausado);
    refrescar();
  }
  // Cualquier otro botón quita la pausa antes de hacer lo suyo.
  function sinPausa() { if (velocidad.pausado) { pausar(false); escena.classList.remove('pausada'); } }
  function siguiente() {
    if (ocupado) return alternarPausa();
    if (pendiente && !mensajeMal && hecho > 0) {
      pendiente = false; quitado = true;
      PASOS[hecho - 1].quitar(ctx);
      refrescar();
      return;
    }
    if (hecho < PASOS.length) return hacerPaso(hecho);
    if (!fin) { fin = true; mensajeMal = null; refrescar(); return; }
    fin = false; construir(0);
  }
  const anterior = () => { if (ocupado) return;
    sinPausa();
    if (quitado && hecho > 0) { quitado = false; pendiente = true; PASOS[hecho - 1].alVer?.(ctx); refrescar(); return; }
    if (fin) { fin = false; mensajeMal = null; refrescar(); } else if (hecho > 0) { mensajeMal = null; construir(hecho - 1); } };
  async function repetir() { if (ocupado || !hecho || fin) return; sinPausa(); const n = hecho; if (await construir(n - 1)) hacerPaso(n - 1); }
  async function irA(i) { sinPausa(); if (ocupado) { generacion++; ocupado = false; enCurso = null; } fin = false; mensajeMal = null; if (await construir(i)) hacerPaso(i); }

  function refrescar() {
    const iv = visto(), p = PASOS[iv];
    barra.classList.toggle('error', !!mensajeMal);
    if (mensajeMal) {
      cPaso.textContent = `Paso ${iv + 1} de ${PASOS.length} · Así NO`;
      cTitulo.textContent = mensajeMal.tituloMal; cTexto.textContent = mensajeMal.textoMal;
    } else if (fin) {
      cPaso.textContent = 'Terminado';
      cTitulo.textContent = cfg.fin.titulo;
      cTexto.textContent = cfg.fin.texto;
    } else if (p) {
      cPaso.textContent = `Paso ${iv + 1} de ${PASOS.length} · ${velocidad.pausado ? 'EN PAUSA' : SESIONES[p.sesion]}`;
      cTitulo.textContent = p.nombre; cTexto.textContent = quitado && p.textoQuitar ? p.textoQuitar : p.texto;
    } else {
      cPaso.textContent = `${PASOS.length} pasos · ${SESIONES.length} sesiones`;
      cTitulo.textContent = cfg.inicio.titulo;
      cTexto.textContent = cfg.inicio.texto;
    }
    bAnt.disabled = ocupado || (hecho === 0 && !fin);
    bRep.disabled = ocupado || hecho === 0 || fin;
    bSig.disabled = false;
    bSig.classList.toggle('pausa', ocupado);
    bSig.title = ocupado ? 'Para el paso aquí para explicarlo (flecha derecha, espacio o P)' : 'Flecha derecha o espacio';
    bSig.textContent = ocupado ? (velocidad.pausado ? '▶ Seguir' : '⏸ Pausa') : pendiente && !ocupado && !mensajeMal && p && p.botonQuitar ? p.botonQuitar : hecho === 0 && !ocupado ? 'Empezar ▶' : hecho < PASOS.length || ocupado ? 'Siguiente ▶' : fin ? 'Volver a empezar' : 'Terminar ▶';
    bMal.hidden = fin || !p || !p.mal;
    bMal.disabled = ocupado;
    let sesion = -1;
    const items = [];
    PASOS.forEach((q, i) => {
      if (q.sesion !== sesion) { sesion = q.sesion; items.push(h('li.tw-sesion', SESIONES[sesion])); }
      const hechoYa = i < hecho && i !== iv;
      items.push(h('li' + (i === iv ? '.actual' : hechoYa ? '.hecho' : ''),
        h('button', { type: 'button', onclick: () => irA(i) }, h('span.am-num', hechoYa ? '✓' : String(i + 1)), h('span', q.nombre))));
    });
    lista.replaceChildren(...items);
    const act = lista.querySelector('.actual');
    if (act) {
      const top = act.offsetTop - pasosEl.offsetTop;
      if (top < pasosEl.scrollTop + 30 || top > pasosEl.scrollTop + pasosEl.clientHeight - 60) pasosEl.scrollTop = top - pasosEl.clientHeight / 2;
    }
  }

  function ponerVelocidad(i) {
    const [f, nombre] = VELOCIDADES[i] || VELOCIDADES[0];
    velocidad.factor = f;
    escena.style.setProperty('--am-vel', f);
    bVel.textContent = 'Velocidad: ' + nombre;
    bVel.setAttribute('aria-pressed', String(f !== 1));
    try { localStorage.setItem(CLAVE_VEL, String(i)); } catch (e) {}
  }
  function cambiarVelocidad() {
    const i = VELOCIDADES.findIndex(([f]) => f === velocidad.factor);
    ponerVelocidad((i + 1) % VELOCIDADES.length);
  }
  async function alternarClase() {
    clase = !clase;
    escena.classList.toggle('clase', clase);
    bClase.textContent = clase ? '✕ Salir' : '⛶ Modo clase';
    try {
      if (clase && escena.requestFullscreen) await escena.requestFullscreen();
      else if (!clase && document.fullscreenElement) await document.exitFullscreen();
    } catch (e) {}
  }
  function alCambiarPantalla() { if (!document.fullscreenElement && clase) { clase = false; escena.classList.remove('clase'); bClase.textContent = '⛶ Modo clase'; } }

  bSig.addEventListener('click', siguiente);
  bAnt.addEventListener('click', anterior);
  bRep.addEventListener('click', repetir);
  bMal.addEventListener('click', verMal);
  bVel.addEventListener('click', cambiarVelocidad);
  bClase.addEventListener('click', alternarClase);
  function alTeclado(ev) {
    if (ev.target.closest && ev.target.closest('input, textarea, select')) return;
    if (!escena.isConnected) return;
    const k = ev.key.toLowerCase();
    if (['arrowright', 'pagedown', ' '].includes(k)) { ev.preventDefault(); siguiente(); }
    else if (['arrowleft', 'pageup'].includes(k)) { ev.preventDefault(); anterior(); }
    else if (k === 'r') repetir();
    else if (k === 'm') verMal();
    else if (k === 'l') cambiarVelocidad();
    else if (k === 'p') alternarPausa();
    else if (k === 'f') alternarClase();
    else if (k === 'escape' && clase) alternarClase();
  }

  return {
    el,
    montado() {
      addEventListener('keydown', alTeclado);
      document.addEventListener('fullscreenchange', alCambiarPantalla);
      ro = new ResizeObserver(() => ajustarPantalla()); ro.observe(vistaEl);
      const bucle = t => { actualizarAnimaciones(t); raf = requestAnimationFrame(bucle); };
      raf = requestAnimationFrame(bucle);
      let v = 0; try { v = +localStorage.getItem(CLAVE_VEL) || 0; } catch (e) {}
      ponerVelocidad(v);
      construir(0);
    },
    destruir() {
      generacion++;
      cancelarAnimaciones(); velocidad.factor = 1;
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      temporizadores.forEach(quitarReloj); temporizadores.clear();
      removeEventListener('keydown', alTeclado);
      document.removeEventListener('fullscreenchange', alCambiarPantalla);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    },
  };
}
