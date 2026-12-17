// arreglajs.js — «Arregla el script»: práctica de JavaScript sin nota. El HTML está bien; el script tiene 5 fallos.
import { h } from '../util.js';
import { PAGINAS, htmlVisible, crearEjercicio, documento, probar, juzgar, igual } from '../web/arreglajs.js';

let serie = 0;

export function vistaArreglaJS() {
  let ej, temporizador = 0, pistas = new Set(), Rmodelo = null, turno = 0, vivo = true;
  const idM = 'vm' + (++serie), idA = 'va' + serie;
  const gutter = h('pre.tw-gutter', { 'aria-hidden': 'true' });
  const area = h('textarea.tw-area', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'aria-label': 'Script de JavaScript de la página' });
  const marco = titulo => h('iframe.tw-vista-p', { title: titulo, sandbox: 'allow-scripts allow-forms' });
  const modelo = marco('Así debe funcionar'), alumno = marco('Tu página');
  const selPagina = h('select#tw-tema', { 'aria-label': 'Página' }, PAGINAS.map(p => h('option', { value: p.id }, p.nombre)));
  const nombreFichero = h('span'), htmlPagina = h('pre.tw-ig-html');
  const consolaM = h('div.tw-js-lineas', { role: 'log', 'aria-label': 'Consola del modelo' }), consolaA = h('div.tw-js-lineas', { role: 'log', 'aria-live': 'polite', 'aria-label': 'Tu consola' });
  const datos = h('div.tw-js-datos');
  const tarjetas = h('ol.tw-errores'), estado = h('p.tw-estado', { 'aria-live': 'polite' }), final = h('p.tw-contador'), tapado = h('div', { 'aria-live': 'polite' });
  const banco = h('div.tw-js-banco', { 'aria-hidden': 'true' });   // aquí se ejecutan las pruebas, fuera de la vista

  function numerar() { gutter.textContent = Array.from({ length: area.value.split('\n').length }, (_, i) => i + 1).join('\n'); gutter.scrollTop = area.scrollTop; }
  const entradas = () => [...datos.querySelectorAll('input')].map(i => i.value);

  // ---------- Las dos consolas: lo que mandan las páginas a la vista ----------
  function linea(caja, clase, texto, donde) {
    caja.append(h('div.' + clase, h('span', texto), donde ? h('small', donde) : null));
    caja.scrollTop = caja.scrollHeight;
  }
  function oir(ev) {
    const d = ev.data;
    if (!d || !ej || (d.tallerJS !== idM && d.tallerJS !== idA)) return;
    const esModelo = d.tallerJS === idM;
    if (ev.source !== (esModelo ? modelo : alumno).contentWindow) return;
    const caja = esModelo ? consolaM : consolaA;
    if (d.tipo === 'log') linea(caja, 'log', String(d.datos));
    if (d.tipo === 'error') linea(caja, 'err', String(d.datos.mensaje), d.datos.linea ? `${ej.pagina.fichero}:${d.datos.linea}` : ej.pagina.fichero);
  }
  addEventListener('message', oir);

  function pintarModelo() { consolaM.replaceChildren(); modelo.srcdoc = documento(ej.pagina, ej.pagina.js, { id: idM, entradas: entradas() }); }
  function pintarAlumno() { consolaA.replaceChildren(); alumno.srcdoc = documento(ej.pagina, area.value, { id: idA, entradas: entradas() }); }

  // ---------- Las pruebas: el script se ejecuta en iframes fuera de la vista y se mira qué hace ----------
  async function evaluar() {
    const mio = ++turno, R = await probar(banco, ej.pagina, area.value);
    if (!vivo || mio !== turno) return;
    const hechos = juzgar(ej.fallos, R), n = hechos.filter(Boolean).length;
    const conError = Object.values(R).some(x => (x.errores || []).length), colgado = Object.values(R).some(x => x.tiempo);
    estado.textContent = `${n} de ${ej.fallos.length} fallos arreglados`;
    tarjetas.replaceChildren(...ej.fallos.map((f, i) => {
      const li = h('li' + (hechos[i] ? '.ok' : ''), h('b', hechos[i] ? `✓ Fallo ${i + 1}: arreglado` : `Fallo ${i + 1}`), h('p', f.nota));
      if (!hechos[i]) li.append(pistas.has(i) ? h('p.tw-sol', f.pista) : h('div.tw-botones-error', h('button.btn.sec.peq', { type: 'button', onclick: () => { pistas.add(i); evaluar(); } }, 'Pista')));
      return li;
    }));
    tapado.replaceChildren(...(n < ej.fallos.length && (conError || colgado) ? [h('p.tw-co-aviso', h('b', 'Ojo: '),
      colgado ? 'tu script no termina (¿un bucle que no acaba nunca?). '
        : consolaA.querySelector('.err') ? 'tu script se para con un error rojo. '
          : 'al usar tu página (pulsar el botón, escribir, enviar el formulario o cambiar lo que contesta el usuario) sale un error rojo: pruébala y mira tu consola. ',
      'Donde salta el error, el script se para: lo que viene después no se ejecuta y un fallo puede tapar a otro. Empieza por el error rojo.')] : []));
    const como = Rmodelo && igual(R, Rmodelo);
    final.replaceChildren(n === ej.fallos.length
      ? (como ? h('span.tw-bien', `¡Script arreglado! ${pistas.size ? `Has usado ${pistas.size} pista${pistas.size === 1 ? '' : 's'}.` : 'Sin usar ninguna pista.'} Prueba con otro.`)
        : h('p.tw-co-aviso', h('b', 'Casi: '), 'los 5 fallos están arreglados, pero al corregir se ha roto otra cosa y tu página ya no hace lo mismo que el modelo. Compara las dos consolas y las dos páginas.'))
      : '');
  }

  function cambio() { numerar(); clearTimeout(temporizador); temporizador = setTimeout(() => { pintarAlumno(); evaluar(); }, 500); }
  async function nuevo() {
    ej = crearEjercicio(selPagina.value); pistas = new Set(); Rmodelo = null;
    const p = ej.pagina;
    nombreFichero.textContent = 'js/' + p.fichero;
    area.value = ej.js; numerar(); htmlPagina.textContent = htmlVisible(p);
    datos.replaceChildren(...(p.datos ? [h('b', 'Lo que contesta el usuario: '),
      ...p.datos.map(d => h('label', d.rotulo + ' ', h('input', { value: d.valor, size: 6, oninput: () => { clearTimeout(temporizador); temporizador = setTimeout(() => { pintarModelo(); pintarAlumno(); }, 400); } }))),
      h('span.tw-nota', 'Cámbialo para probar otros casos.')] : []));
    datos.hidden = !p.datos;
    pintarModelo(); pintarAlumno();
    const mio = ++turno, Rm = await probar(banco, p, p.js);
    if (!vivo || mio !== turno) return;
    Rmodelo = Rm; evaluar();
  }
  area.addEventListener('input', cambio);
  area.addEventListener('scroll', () => { gutter.scrollTop = area.scrollTop; });
  area.addEventListener('keydown', ev => { if (ev.key === 'Tab' && !ev.shiftKey) { ev.preventDefault(); area.setRangeText('  ', area.selectionStart, area.selectionEnd, 'end'); area.dispatchEvent(new Event('input')); } });

  const el = h('section.tw-practica',
    h('div.am-cab', h('div',
      h('span.etiqueta', 'Práctica de JavaScript · sin nota'),
      h('h1', 'Arregla el script'),
      h('p.lead', 'El HTML y el CSS de esta página están bien, pero en su script se han colado 5 fallos. Prueba tu página, compárala con el modelo, mira la consola (los errores rojos dicen la línea) y corrige el script hasta que haga lo mismo. No toques el HTML: no hace falta.'))),
    h('div.tw-p-barra', selPagina,
      h('button.btn', { type: 'button', onclick: nuevo }, 'Nuevo script'),
      h('button.btn.sec', { type: 'button', onclick: () => { area.value = ej.js; pistas.clear(); numerar(); pintarAlumno(); evaluar(); } }, 'Volver a empezar este'),
      h('button.btn.sec', { type: 'button', title: 'Vuelve a cargar tu página, como F5', onclick: () => { pintarModelo(); pintarAlumno(); } }, 'Recargar las páginas'), estado),
    datos,
    h('div.tw-p-rejilla.tw-ig',
      h('div.tw-p-editor', h('div.tw-p-cab', h('span.ico.js'), nombreFichero), h('div.tw-p-codigo', gutter, area)),
      h('div.tw-ig-vistas',
        h('div.tw-p-vista', h('p.tw-ig-rotulo', 'Así debe funcionar (pruébala)'), modelo),
        h('div.tw-p-vista', h('p.tw-ig-rotulo.tuya', 'Tu página'), alumno))),
    h('div.tw-js-consolas',
      h('div.tw-js-consola', h('p.tw-js-cab', 'Consola del modelo'), consolaM),
      h('div.tw-js-consola.tuya', h('p.tw-js-cab', 'Tu consola (lo que verías con F12)'), consolaA)),
    h('div.tw-p-abajo',
      h('div', h('h2', 'El HTML (no hay que tocarlo)'), htmlPagina),
      h('div', h('h2', 'Los 5 fallos'), h('p.tw-nota', 'Se marcan en verde cuando esa parte de tu página ya funciona como el modelo. Si arreglas uno y no se marca, puede que otro fallo lo esté tapando: sigue con los demás.'), tapado, tarjetas, final)),
    banco);
  selPagina.addEventListener('change', nuevo);
  return { el, montado: nuevo, destruir() { vivo = false; turno++; clearTimeout(temporizador); removeEventListener('message', oir); } };
}
