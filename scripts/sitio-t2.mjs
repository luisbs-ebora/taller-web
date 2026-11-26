import { PASOS } from '../assets/js/web/pasos.js';
import { writeFileSync } from 'node:fs';
const E = { archivos: new Map(), carpetas: new Map() };
const ins = (n, ancla, t, antes) => { const c = E.archivos.get(n) || ''; let p = c.length; if (ancla != null) { const i = c.indexOf(ancla); p = antes ? i : i + ancla.length; } E.archivos.set(n, c.slice(0, p) + t + c.slice(p)); };
const ctx = new Proxy({ E, rapido: true, carpeta: async (n, f = []) => E.carpetas.set(n, f.slice()), nuevo: async (n, c = '') => E.archivos.set(n, c),
  renombrar: async (a, b) => { const m = new Map(); for (const [k, v] of E.archivos) m.set(k === a ? b : k, v); E.archivos = m; },
  escribir: async (n, a, t, o = {}) => ins(n, a, t, o.antes), pegar: async (n, a, t, o = {}) => ins(n, a, t, o.antes),
  cambiar: async (n, v, w) => E.archivos.set(n, E.archivos.get(n).replace(v, w)), poner: (n, c) => E.archivos.set(n, c), lineaDe: () => 1, validar: () => [] },
  { get: (o, k) => k in o ? o[k] : (async () => {}) });
for (const p of PASOS) await p.hacer(ctx);
const out = `// sitio-t2.js — Cómo queda la carpeta web-t2 al terminar «Mi primer sitio web» (Tema 2). Es el punto de partida
// de la clase de CSS del Tema 3, que empieza copiándola como web-t3.
// GENERADO a partir de pasos.js con scripts/sitio-t2.mjs: si cambia la clase del Tema 2, vuelve a generarlo.
export const ARCHIVOS_T2 = ${JSON.stringify(Object.fromEntries(E.archivos), null, 2)};
export const CARPETAS_T2 = ${JSON.stringify(Object.fromEntries(E.carpetas))};
`;
writeFileSync(process.argv[2], out);
console.log('ok', [...E.archivos.keys()]);
