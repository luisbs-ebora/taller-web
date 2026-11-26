// coloca.js — «Coloca la página»: práctica de Flexbox y diseño adaptable, sin nota y sin guardar nada.
import { h } from '../util.js';
import { HTML, CSS_INICIAL, documento, crearCaso, avisos, ANCHO_ESCRITORIO, ANCHO_MOVIL } from '../web/coloca.js';

const nuevaSemilla = () => 1000 + Math.floor(Math.random() * 9000);

export function vistaColoca(semillaInicial) {
  let caso, temporizador = 0, pistas = new Set(), listos = { E: false, M: false }, ro = null;
  const gutter = h('pre.tw-gutter', { 'aria-hidden': 'true' });
  const area = h('textarea.tw-area', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'aria-label': 'Hoja de estilos CSS de la página' });
  const marco = titulo => h('iframe.tw-co-marco', { title: titulo, sandbox: 'allow-same-origin' });
  const escritorio = marco('Tu página en el escritorio'), movil = marco('Tu página en el móvil');
  const cajaE = h('div.tw-co-pantalla.escritorio', escritorio), cajaM = h('div.tw-co-pantalla.movil', movil);
  const htmlPagina = h('pre.tw-ig-html', HTML);
  const lista = h('ol.tw-errores'), avisosEl = h('div.tw-co-avisos', { 'aria-live': 'polite' });
  const estado = h('p.tw-estado', { 'aria-live': 'polite' }), final = h('p.tw-contador'), numCaso = h('span.tw-co-caso');

  function numerar() { gutter.textContent = Array.from({ length: area.value.split('\n').length }, (_, i) => i + 1).join('\n'); gutter.scrollTop = area.scrollTop; }

  // El escritorio se dibuja a 1100 px y se escala para que quepa; el móvil, a 380 px (se escala solo si no cabe).
  function ajustar() {
    for (const [cajaX, iframe, ancho] of [[cajaE, escritorio, ANCHO_ESCRITORIO], [cajaM, movil, ANCHO_MOVIL]]) {
      const w = cajaX.clientWidth, alto = cajaX.clientHeight;
      if (!w || !alto) continue;
      const k = Math.min(1, w / ancho);
      iframe.style.width = ancho + 'px';
      iframe.style.height = (alto / k) + 'px';
      iframe.style.transform = `scale(${k})`;
    }
  }

  function evaluar() {
    if (!caso || !listos.E || !listos.M) return;
    const E = escritorio.contentDocument, M = movil.contentDocument;
    if (!E || !M || !E.body || !M.body) return;
    let hechos;
    try { hechos = caso.objetivos.map(o => !!o.cumple(E, M)); } catch (e) { console.error(e); return; }
    const n = hechos.filter(Boolean).length;
    estado.textContent = `${n} de ${caso.objetivos.length} objetivos cumplidos`;
    lista.replaceChildren(...caso.objetivos.map((o, i) => {
      const li = h('li' + (hechos[i] ? '.ok' : ''), h('b', hechos[i] ? `✓ Objetivo ${i + 1}: cumplido` : `Objetivo ${i + 1}`), h('p', o.titulo));
      if (!hechos[i]) li.append(pistas.has(o.id) ? h('p.tw-sol', o.pista) : h('div.tw-botones-error', h('button.btn.sec.peq', { type: 'button', onclick: () => { pistas.add(o.id); evaluar(); } }, 'Pista')));
      return li;
    }));
    let av = [];
    try { av = avisos(E, M, area.value); } catch (e) { console.error(e); }
    avisosEl.replaceChildren(...av.map(t => h('p.tw-co-aviso', h('b', 'Ojo: '), t)));
    final.replaceChildren(n === caso.objetivos.length
      ? h('span.tw-bien', `¡Página colocada! ${pistas.size ? `Has usado ${pistas.size} pista${pistas.size === 1 ? '' : 's'}.` : 'Sin usar ninguna pista.'} `, h('button.btn.peq', { type: 'button', onclick: () => nuevo() }, 'Otra'))
      : '');
  }
  for (const [iframe, clave] of [[escritorio, 'E'], [movil, 'M']]) iframe.addEventListener('load', () => {
    listos[clave] = true;
    const d = iframe.contentDocument;
    if (d) d.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('a')) ev.preventDefault(); });
    evaluar();
  });
  function pintar() {
    listos.E = listos.M = false;
    const doc = documento(area.value);
    escritorio.srcdoc = doc; movil.srcdoc = doc;
  }
  function nuevo(semilla) {
    caso = crearCaso(semilla ?? nuevaSemilla()); pistas = new Set();
    numCaso.textContent = 'Caso ' + caso.semilla;
    history.replaceState(null, '', '#/coloca?caso=' + caso.semilla);
    area.value = CSS_INICIAL; numerar(); pintar();
  }
  area.addEventListener('input', () => { numerar(); clearTimeout(temporizador); temporizador = setTimeout(pintar, 350); });
  area.addEventListener('scroll', () => { gutter.scrollTop = area.scrollTop; });
  area.addEventListener('keydown', ev => { if (ev.key === 'Tab' && !ev.shiftKey) { ev.preventDefault(); area.setRangeText('  ', area.selectionStart, area.selectionEnd, 'end'); area.dispatchEvent(new Event('input')); } });

  const el = h('section.tw-practica',
    h('div.am-cab', h('div',
      h('span.etiqueta', 'Práctica de CSS · sin nota'),
      h('h1', 'Coloca la página'),
      h('p.lead', 'La hoja de estilos de este taller de bicis ya tiene los colores y la letra, pero nada está colocado. Escribe al final de la hoja lo que falta para cumplir los objetivos: se ponen en verde en cuanto tu página lo hace, en el escritorio y en el móvil a la vez. No toques el HTML: no hace falta.'))),
    h('div.tw-p-barra', numCaso,
      h('button.btn', { type: 'button', onclick: () => nuevo() }, 'Otra'),
      h('button.btn.sec', { type: 'button', onclick: () => { area.value = CSS_INICIAL; numerar(); pintar(); } }, 'Volver a empezar esta'), estado),
    h('div.tw-co-rejilla',
      h('div.tw-p-editor', h('div.tw-p-cab', h('span.ico.css'), 'css/estilos.css'), h('div.tw-p-codigo', gutter, area)),
      h('div.tw-co-vistas',
        h('div.tw-p-vista', h('p.tw-ig-rotulo', `Escritorio · ${ANCHO_ESCRITORIO} px`), cajaE),
        h('div.tw-p-vista.tw-co-movil', h('p.tw-ig-rotulo', `Móvil · ${ANCHO_MOVIL} px`), cajaM))),
    h('div.tw-p-abajo',
      h('div', h('h2', 'Los objetivos'), h('p.tw-nota', 'Se marcan en verde en cuanto tu página lo cumple. Vale cualquier forma de conseguirlo.'), avisosEl, lista, final),
      h('div', h('h2', 'El HTML (no hay que tocarlo)'), htmlPagina)));
  return {
    el,
    montado() {
      nuevo(semillaInicial || undefined);
      ro = new ResizeObserver(ajustar); ro.observe(cajaE); ro.observe(cajaM); ajustar();
    },
    destruir() { clearTimeout(temporizador); if (ro) ro.disconnect(); }
  };
}
