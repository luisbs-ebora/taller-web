// Genera assets/js/web/sitio-t3.js: cómo queda la carpeta web-t3 al terminar «Mi primera hoja de estilos».
// Uso: node scripts/sitio-t3.mjs assets/js/web/sitio-t3.js
import { PASOS_CSS, CLASE_CSS } from '../assets/js/web/pasos-css.js';
import { writeFileSync } from 'node:fs';
const E = { archivos: new Map(), carpetas: new Map(), raiz: 'web-t2' };
CLASE_CSS.inicial(E);
const ins = (n, ancla, t, antes) => { const c = E.archivos.get(n) || ''; let p = c.length; if (ancla != null) { const i = c.indexOf(ancla); if (i < 0) throw new Error('No encuentro ' + ancla); p = antes ? i : i + ancla.length; } E.archivos.set(n, c.slice(0, p) + t + c.slice(p)); };
const ctx = new Proxy({ E, rapido: true, carpeta: async (n, f = []) => E.carpetas.set(n, f.slice()), nuevo: async (n, c = '') => E.archivos.set(n, c),
  renombrar: async (a, b) => { const m = new Map(); for (const [k, v] of E.archivos) m.set(k === a ? b : k, v); E.archivos = m; },
  escribir: async (n, a, t, o = {}) => ins(n, a, t, o.antes), pegar: async (n, a, t, o = {}) => ins(n, a, t, o.antes),
  cambiar: async (n, v, w) => E.archivos.set(n, E.archivos.get(n).replace(v, () => w)), poner: (n, c) => E.archivos.set(n, c), lineaDe: () => 1, validar: () => [], doc: () => null, raiz: n => { E.raiz = n; } },
  { get: (o, k) => k in o ? o[k] : (async () => {}) });
for (const p of PASOS_CSS) await p.hacer(ctx);
const out = `// sitio-t3.js — Cómo queda la carpeta web-t3 al terminar «Mi primera hoja de estilos» (Tema 3, CSS). Es el punto de
// partida de la clase de JavaScript «Mi primer script».
// GENERADO a partir de pasos-css.js con scripts/sitio-t3.mjs: si cambia la clase de CSS, vuelve a generarlo.
export const ARCHIVOS_T3 = ${JSON.stringify(Object.fromEntries(E.archivos), null, 2)};
export const CARPETAS_T3 = ${JSON.stringify(Object.fromEntries(E.carpetas))};
`;
writeFileSync(process.argv[2], out);
console.log('ok', E.raiz, [...E.archivos.keys()]);
