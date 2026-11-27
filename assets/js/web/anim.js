// Animaciones con promesas: animar(ms, fn) llama a fn(t) con t de 0 a 1.
// Admite velocidad lenta (factor > 1) y modo instantáneo (para saltar de paso).
const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const ease = {
  lineal: t => t,
  suave: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  salida: t => 1 - Math.pow(1 - t, 3),
  muelle: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  rebote: t => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  },
};

const activas = new Set();
let factor = 1;
let instantaneo = false;
let pausado = false, tPausa = 0;
const relojes = new Set();   // temporizadores que se paran con la pausa (bocadillos, marcas)

export const velocidad = {
  get factor() { return factor; },
  set factor(f) { factor = f; },
  get instantaneo() { return instantaneo; },
  get pausado() { return pausado; },
};

// Pausa: congela las animaciones y los temporizadores; al seguir, todo continúa donde estaba.
export function pausar(si) {
  if (si === pausado) return;
  const ahora = performance.now();
  if (si) tPausa = ahora;
  else {
    const d = ahora - tPausa;
    for (const a of activas) a.t0 += d;
    for (const r of relojes) r.fin += d;
  }
  pausado = si;
}

// Como setTimeout, pero va con el reloj de las animaciones (se para con la pausa).
export function enReloj(ms, fn) { const r = { fin: (pausado ? tPausa : performance.now()) + ms, fn }; relojes.add(r); return r; }
export function quitarReloj(r) { relojes.delete(r); }

export function animar(ms, fn, e = ease.suave) {
  if (instantaneo) { fn(e(1), 1); return Promise.resolve(); }
  const dur = reducir ? Math.min(ms, 120) : ms * factor;
  return new Promise(res => activas.add({ t0: pausado ? tPausa : performance.now(), dur, fn, e, res }));
}

export const esperar = ms => animar(ms, () => {}, ease.lineal);

// Ejecuta fn con todas las animaciones resueltas al momento.
export async function alMomento(fn) {
  instantaneo = true;
  try { await fn(); } finally { instantaneo = false; }
}

export function actualizarAnimaciones(ahora) {
  if (pausado) return;
  for (const r of relojes) if (ahora >= r.fin) { relojes.delete(r); r.fn(); }
  for (const a of activas) {
    const p = Math.min(1, Math.max(0, (ahora - a.t0) / a.dur));
    a.fn(a.e(p), p);
    if (p === 1) { activas.delete(a); a.res(); }
  }
}

export function cancelarAnimaciones() { activas.clear(); relojes.clear(); pausado = false; }
