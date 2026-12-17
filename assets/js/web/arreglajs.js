// arreglajs.js — Práctica «Arregla el script» (JavaScript): dos páginas, cada una con su script bien hecho y varios
// fallos escondidos al azar. El script del alumno se ejecuta de verdad, dentro de un iframe aislado (sandbox), con un
// arnés que recoge lo que escribe en la consola, los avisos, los errores con su línea y el resultado de cada prueba.
// Sin nota y sin guardar nada.

// ---------- Primera página: la taquilla de un cine. Solo la Sección 3: prompt, Number, operadores, if y for. ----------
const HTML_CINE = `<header>
  <h1>Cine Avenida</h1>
</header>
<main>
  <h2>Taquilla</h2>
  <p>Adulto: 8 euros · Niño: 5 euros.</p>
  <p>Con 5 entradas o más, 4 euros de descuento. Como mucho, 10 entradas.</p>
</main>`;

const CSS_CINE = `body { font-family: Arial, sans-serif; color: #222222; margin: 0; }
header { background-color: #7a1f3d; color: white; padding: 12px 16px; }
h1 { font-size: 24px; margin: 0; }
main { padding: 8px 16px; }
h2 { color: #7a1f3d; margin: 8px 0; }
p { margin: 6px 0; }`;

const JS_CINE = `// Taquilla del Cine Avenida: calcula lo que hay que pagar
console.log("El script cine.js se ha cargado");

const nombre = prompt("¿Cómo te llamas?");
const adultos = Number(prompt("¿Cuántas entradas de adulto?"));
const ninos = Number(prompt("¿Cuántas entradas de niño?"));

const entradas = adultos + ninos;
let total = adultos * 8 + ninos * 5;
console.log("Entradas:", entradas);

if (entradas >= 5) {
  total = total - 4;
  console.log("Descuento de grupo: 4 euros menos");
}
console.log("Total a pagar:", total);

if (total === 0) {
  alert("No has pedido ninguna entrada");
} else if (entradas > 10) {
  alert("Solo se pueden comprar 10 entradas como mucho");
} else {
  alert(\`\${nombre}, son \${total.toFixed(2)} euros\`);
  for (let i = 1; i <= entradas; i++) {
    console.log(\`Entrada \${i} de \${entradas}\`);
  }
}`;

const LIMITE = 'Solo se pueden comprar 10 entradas como mucho';
const aviso = s => (s && s.alertas && s.alertas[0]) || '';
const lineas = s => (s && s.consola) || [];
const PRECIO = /^Lucía, son -?\d+\.\d\d euros$/;
// El aviso con el precio sale bien en alguna de las pruebas (da igual en cuál: otro fallo puede cambiar por dónde va el if)
const avisoVa = R => Object.values(R).some(s => PRECIO.test(aviso(s)));
// En todas las pruebas que llegan al bucle salen tantas líneas «Entrada i de N» como dice N
const forVa = R => { let alguna = false;
  for (const s of Object.values(R)) { const l = lineas(s).map(x => /^Entrada \d+ de (\d+)$/.exec(x)).filter(Boolean); if (!l.length) continue; if (l.length !== Number(l[0][1])) return false; alguna = true; }
  return alguna; };

// Cada fallo: grupo (no se mezclan dos del mismo grupo), texto bueno → texto con el fallo, qué se nota, pista y
// ok(R): con los resultados de las pruebas, si esa parte ya funciona.
const FALLOS_CINE = [
  { grupo: 'numero', bien: 'const adultos = Number(prompt("¿Cuántas entradas de adulto?"));', mal: 'const adultos = prompt("¿Cuántas entradas de adulto?");',
    nota: 'Con 2 entradas de adulto y 1 de niño, la consola dice «Entradas: 21» en vez de «Entradas: 3».',
    pista: 'Lo que escribe el usuario en un prompt llega siempre como texto, y el + con un texto no suma: pega. Hay que convertirlo con Number(…).',
    ok: R => lineas(R.dos1).includes('Entradas: 3') },
  { grupo: 'total', bien: 'let total = adultos * 8 + ninos * 5;', mal: 'const total = adultos * 8 + ninos * 5;',
    nota: 'Con 4 entradas de adulto y 2 de niño, el script se para con un error rojo y no sale ningún aviso.',
    pista: 'Mira la línea del error en la consola: ahí se intenta cambiar un valor. Una variable creada con const no puede cambiar nunca; si va a cambiar, se crea con let.',
    ok: R => lineas(R.cuatro2).includes('Total a pagar: 38') },
  { grupo: 'total', bien: '  total = total - 4;', mal: '  total - 4;',
    nota: 'Con 4 entradas de adulto y 2 de niño, la consola dice que hay descuento de grupo, pero el total sigue siendo 42.',
    pista: 'Hacer la resta no basta: el resultado hay que guardarlo otra vez en la variable, con el signo =.',
    ok: R => lineas(R.cuatro2).includes('Total a pagar: 38') },
  { grupo: 'descuento', bien: 'if (entradas >= 5) {', mal: 'if (entradas => 5) {',
    nota: 'Con solo 3 entradas de niño ya aplica el descuento de grupo, que es para 5 entradas o más.',
    pista: '«Mayor o igual» se escribe >=, con el signo mayor delante. Escrito al revés es otra cosa, y el navegador no avisa.',
    ok: R => lineas(R.cero3).some(l => l.startsWith('Total a pagar:')) && !lineas(R.cero3).some(l => l.startsWith('Descuento')) },
  { grupo: 'cero', bien: 'if (total === 0) {', mal: 'if (total = 0) {',
    nota: 'Pidas las entradas que pidas, el aviso dice que son 0.00 euros.',
    pista: 'Un solo = guarda un valor en la variable; para comparar se usa ===. Es el error más típico.',
    // Con este fallo, total vale siempre 0 al llegar al aviso. Si otro fallo cambia por dónde va el if, la comparación
    // está bien cuando algún aviso enseña un total que no es 0 (-4 con el descuento mal puesto, 80 con el límite al revés).
    ok: R => aviso(R.ninguna) === 'No has pedido ninguna entrada' || aviso(R.ninguna) === 'Lucía, son -4.00 euros' ||
      (PRECIO.test(aviso(R.doce)) && aviso(R.doce) !== 'Lucía, son 0.00 euros') },
  { grupo: 'limite', bien: '} else if (entradas > 10) {', mal: '} else if (entradas < 10) {',
    nota: 'Con 3 entradas dice que solo se pueden comprar 10 como mucho, y con 12 las cobra.',
    pista: 'Revisa el signo de la comparación: > es «mayor que» y < es «menor que».',
    ok: R => aviso(R.doce) === LIMITE && aviso(R.cero3) !== LIMITE },
  { grupo: 'aviso', bien: 'alert(`${nombre}, son ${total.toFixed(2)} euros`);', mal: 'alert("${nombre}, son ${total.toFixed(2)} euros");',
    nota: 'El aviso sale con los símbolos ${ } tal cual, sin el nombre ni el precio.',
    pista: 'Las plantillas con ${ } solo funcionan entre comillas invertidas (la tecla a la derecha de la P), no entre comillas normales.',
    ok: avisoVa },
  { grupo: 'aviso', bien: 'alert(`${nombre}, son ${total.toFixed(2)} euros`);', mal: 'alert(`${Nombre}, son ${total.toFixed(2)} euros`);',
    nota: 'Después de pedir los datos no sale el aviso con el precio: el script se para con un error rojo «is not defined».',
    pista: 'Los nombres de las variables distinguen mayúsculas de minúsculas. Mira cómo se llama la variable donde se guardó el nombre.',
    ok: avisoVa },
  { grupo: 'for', bien: 'for (let i = 1; i <= entradas; i++) {', mal: 'for (let i = 1; i < entradas; i++) {',
    nota: 'En la consola falta la última entrada: con 3 entradas solo salen «Entrada 1 de 3» y «Entrada 2 de 3».',
    pista: 'Mira hasta cuándo sigue el bucle: con < se para antes de llegar al último número; con <= también lo cuenta.',
    ok: forVa },
  { grupo: 'for', bien: 'for (let i = 1; i <= entradas; i++) {', mal: 'for (let i = 1; i <= entradas; i++ {',
    nota: 'El script no hace nada: ni siquiera pregunta el nombre. En la consola hay un error rojo.',
    pista: 'Un error de escritura (falta o sobra un paréntesis, una llave o una comilla) impide que se ejecute todo el script. Ve a la línea que dice la consola y cuenta los paréntesis que se abren y los que se cierran.',
    ok: forVa },
];

// ---------- Segunda página: un gimnasio. Sección 4: funciones, DOM, eventos y validación. ----------
const HTML_GIMNASIO = `<header>
  <h1>Gimnasio Atlas</h1>
</header>
<main>
  <button id="boton-horario" type="button">Ver horario</button>
  <p id="horario" class="oculto">De lunes a viernes, de 7:00 a 22:00. Sábados, de 9:00 a 14:00.</p>
  <h2>Apúntate</h2>
  <p id="mensaje"></p>
  <form action="gracias.html">
    <p><label for="nombre">Nombre</label> <input id="nombre" name="nombre"></p>
    <p><label for="edad">Edad</label> <input id="edad" name="edad" type="number"></p>
    <p><label for="comentario">Comentario</label> <textarea id="comentario" name="comentario" maxlength="100"></textarea>
      <small id="contador">0 / 100</small></p>
    <button type="submit">Enviar</button>
  </form>
</main>`;

const CSS_GIMNASIO = `body { font-family: Arial, sans-serif; color: #222222; margin: 0; }
header { background-color: #14532d; color: white; padding: 12px 16px; }
h1 { font-size: 24px; margin: 0; }
main { padding: 10px 16px; }
h2 { color: #14532d; margin: 12px 0 4px; }
p { margin: 6px 0; }
label { display: inline-block; width: 90px; }
textarea { vertical-align: top; width: 180px; height: 40px; }
button { padding: 6px 12px; }
#horario { background-color: #e7f6ec; padding: 8px; }
.oculto { display: none; }
.error { color: #c2412d; font-weight: bold; }`;

const JS_GIMNASIO = `// Gimnasio Atlas: el horario, el contador de letras y el formulario
const botonHorario = document.querySelector("#boton-horario");
const horario = document.querySelector("#horario");
const formulario = document.querySelector("form");
const nombre = document.querySelector("#nombre");
const edad = document.querySelector("#edad");
const comentario = document.querySelector("#comentario");
const contador = document.querySelector("#contador");
const mensaje = document.querySelector("#mensaje");

function cambiarHorario() {
  horario.classList.toggle("oculto");
}

function mostrarError(texto) {
  mensaje.textContent = texto;
  mensaje.classList.add("error");
}

botonHorario.addEventListener("click", cambiarHorario);

comentario.addEventListener("input", function () {
  contador.textContent = comentario.value.length + " / 100";
});

formulario.addEventListener("submit", function (evento) {
  if (nombre.value.trim().length < 3) {
    evento.preventDefault();
    mostrarError("Escribe tu nombre (al menos 3 letras).");
  } else if (Number(edad.value) < 16) {
    evento.preventDefault();
    mostrarError("Para apuntarte tienes que tener 16 años o más.");
  }
});`;

const ROJO = 'rgb(194, 65, 45)';
const res = (R, k) => (R[k] && R[k].r) || {};
const botonVa = R => res(R, 'boton').inicio === false && res(R, 'boton').clic1 === true;
const contadorVa = R => res(R, 'contador').texto === '4 / 100';
const mensajeVa = R => res(R, 'corto').mensaje === 'Escribe tu nombre (al menos 3 letras).';
const conError = (R, k) => !!(R[k] && (R[k].errores || []).length);
// La comprobación de la edad está bien si el menor no se envía y el adulto sí. Si el submit falla al cancelar (otro fallo),
// vale con que lo intente solo con el menor: el error sale con 14 años y con 20 no.
const edadVa = R => res(R, 'valido').prevenido === false && !conError(R, 'valido') && res(R, 'valido').mensaje === '' &&
  (res(R, 'menor').prevenido === true || conError(R, 'menor'));

const FALLOS_GIMNASIO = [
  { grupo: 'boton', bien: 'const horario = document.querySelector("#horario");', mal: 'const horario = document.querySelector("horario");',
    nota: 'Al pulsar «Ver horario» no pasa nada y sale un error rojo en la consola.',
    pista: 'querySelector usa los mismos selectores que CSS: para buscar por id hace falta la almohadilla. Si no encuentra nada devuelve null, y la línea que lo usa después da el error.',
    ok: botonVa },
  { grupo: 'boton', bien: 'botonHorario.addEventListener("click", cambiarHorario);', mal: 'botonHorario.addEventListener("onclick", cambiarHorario);',
    nota: 'Al pulsar «Ver horario» no pasa nada, y en la consola no hay ningún error.',
    pista: 'En addEventListener el nombre del evento se escribe sin «on».',
    ok: botonVa },
  { grupo: 'boton', bien: 'botonHorario.addEventListener("click", cambiarHorario);', mal: 'botonHorario.addEventListener("click", cambiarHorario());',
    nota: 'El horario aparece nada más cargar la página, sin pulsar nada, y después el botón no hace nada.',
    pista: 'A addEventListener se le pasa el nombre de la función sin paréntesis. Con paréntesis, la función se ejecuta al cargar la página y no al pulsar.',
    ok: botonVa },
  { grupo: 'toggle', bien: 'horario.classList.toggle("oculto");', mal: 'horario.classList.remove("oculto");',
    nota: 'El horario se abre al pulsar el botón, pero al pulsar otra vez no se cierra.',
    pista: 'Para un botón de abrir y cerrar hace falta la instrucción de classList que pone la clase si no está y la quita si está.',
    ok: R => res(R, 'abrir').t1 === true && res(R, 'abrir').t2 === false },
  { grupo: 'contador', bien: 'const contador = document.querySelector("#contador");', mal: 'const contador = document.querySelector("#Contador");',
    nota: 'Al escribir en Comentario, el contador sigue en «0 / 100» y sale un error rojo en la consola.',
    pista: 'Los id distinguen mayúsculas de minúsculas. Mira en el HTML cómo está escrito el id del contador.',
    ok: contadorVa },
  { grupo: 'contador', bien: 'comentario.value.length + " / 100"', mal: 'comentario.length + " / 100"',
    nota: 'Al escribir en Comentario, el contador pone «undefined / 100».',
    pista: 'Lo que hay escrito en un campo está en su propiedad value. Las letras se cuentan sobre ese texto.',
    ok: contadorVa },
  { grupo: 'mensaje', bien: 'mensaje.textContent = texto;', mal: 'mensaje.textcontent = texto;',
    nota: 'Con un nombre de dos letras el formulario no se envía, pero no sale ningún mensaje que diga por qué. En la consola no hay errores.',
    pista: 'JavaScript distingue mayúsculas de minúsculas también en las propiedades: revisa cómo se escribe la que cambia el texto de un elemento.',
    ok: R => res(R, 'aviso').texto === 'Prueba' || (res(R, 'aviso').texto === undefined && mensajeVa(R)) },
  { grupo: 'mensaje', bien: 'mostrarError("Escribe tu nombre (al menos 3 letras).");', mal: 'mostrarerror("Escribe tu nombre (al menos 3 letras).");',
    nota: 'Con un nombre de dos letras no sale ningún mensaje y aparece un error rojo «is not defined» en la consola.',
    pista: 'El nombre de una función tiene que escribirse igual al definirla y al llamarla, mayúsculas incluidas.',
    ok: mensajeVa },
  { grupo: 'clase', bien: 'mensaje.classList.add("error");', mal: 'mensaje.classList.add(".error");',
    nota: 'El mensaje de error sale, pero en negro: debería salir en rojo y en negrita.',
    pista: 'El punto es del selector de CSS. En classList se escribe solo el nombre de la clase.',
    ok: R => ['aviso', 'corto', 'menor', 'valido'].some(k => res(R, k).color === ROJO) },
  { grupo: 'edad', bien: '    evento.preventDefault();\n    mostrarError("Para apuntarte', mal: '    mostrarError("Para apuntarte',
    nota: 'Con 14 años sale el mensaje de que hay que tener 16, pero el formulario se envía igual.',
    pista: 'Avisar no basta: para que el formulario no se envíe hay que cancelar el envío, como se hace en la comprobación del nombre.',
    ok: edadVa },
  { grupo: 'edad', bien: 'Number(edad.value) < 16', mal: 'Number(edad.value) > 16',
    nota: 'Con 14 años deja apuntarse, y con 20 dice que hay que tener 16 o más.',
    pista: 'Revisa el signo de la comparación: > es «mayor que» y < es «menor que».',
    ok: edadVa },
  { grupo: 'evento', bien: 'formulario.addEventListener("submit", function (evento) {', mal: 'formulario.addEventListener("submit", function () {',
    nota: 'Con un nombre de dos letras, el formulario se envía igual y sale un error rojo «evento is not defined».',
    pista: 'La función del submit recibe entre sus paréntesis un parámetro con la información de lo que ha pasado. Si no lo recibe, dentro de la función ese nombre no existe.',
    ok: R => res(R, 'corto').prevenido === true },
];

// Pruebas del gimnasio: código que se ejecuta dentro del iframe, después del script del alumno. Rellena «r».
const AYUDA = `var $ = function (s) { return document.querySelector(s); };
function enviar(n, e) { $('#nombre').value = n; $('#edad').value = e; var ev = new Event('submit', { bubbles: true, cancelable: true }); $('form').dispatchEvent(ev);
  var m = $('#mensaje'); r.prevenido = ev.defaultPrevented; r.mensaje = m.textContent; r.color = getComputedStyle(m).color; }
`;
const PRUEBAS_GIMNASIO = {
  boton: { codigo: AYUDA + `var h = $('#horario'), ve = function () { return getComputedStyle(h).display !== 'none'; }; r.inicio = ve(); $('#boton-horario').click(); r.clic1 = ve(); $('#boton-horario').click(); r.clic2 = ve();` },
  abrir: { codigo: AYUDA + `var h = $('#horario'), ve = function () { return getComputedStyle(h).display !== 'none'; }, b = $('#boton-horario');
    var pulsa = typeof cambiarHorario === 'function' ? cambiarHorario : function () { b.click(); };
    h.classList.add('oculto'); pulsa(); r.t1 = ve(); pulsa(); r.t2 = ve();` },
  aviso: { codigo: AYUDA + `if (typeof mostrarError === 'function') { mostrarError('Prueba'); var m = $('#mensaje'); r.texto = m.textContent; r.color = getComputedStyle(m).color; }` },
  contador: { codigo: AYUDA + `var c = $('#comentario'); c.value = 'Hola'; c.dispatchEvent(new Event('input', { bubbles: true })); r.texto = $('#contador').textContent;` },
  corto: { codigo: AYUDA + `enviar('Lu', '20');` },
  menor: { codigo: AYUDA + `enviar('Lucía Martín', '14');` },
  valido: { codigo: AYUDA + `enviar('Lucía Martín', '20');` },
};
// Pruebas del cine: lo que contesta el usuario a los tres prompt. Se mira la consola y los avisos.
const PRUEBAS_CINE = {
  dos1: { entradas: ['Lucía', '2', '1'] }, cuatro2: { entradas: ['Lucía', '4', '2'] }, ninguna: { entradas: ['Lucía', '0', '0'] },
  doce: { entradas: ['Lucía', '8', '4'] }, cero3: { entradas: ['Lucía', '0', '3'] },
};

export const PAGINAS = [
  { id: 'cine', nombre: 'La taquilla de un cine (variables, operadores, if y for)', titulo: 'Cine Avenida', fichero: 'cine.js', html: HTML_CINE, css: CSS_CINE, js: JS_CINE,
    fallos: FALLOS_CINE, pruebas: PRUEBAS_CINE,
    datos: [{ rotulo: 'Nombre', valor: 'Lucía' }, { rotulo: 'Entradas de adulto', valor: '2' }, { rotulo: 'Entradas de niño', valor: '1' }] },
  { id: 'gimnasio', nombre: 'Un gimnasio (funciones, DOM, eventos y formulario)', titulo: 'Gimnasio Atlas', fichero: 'gimnasio.js', html: HTML_GIMNASIO, css: CSS_GIMNASIO, js: JS_GIMNASIO,
    fallos: FALLOS_GIMNASIO, pruebas: PRUEBAS_GIMNASIO, datos: null },
];

/** El HTML que se enseña al alumno: el de la página, con el enlace al script en el head. */
export const htmlVisible = p => `<head>
  <meta charset="UTF-8">
  <title>${p.titulo}</title>
  <link rel="stylesheet" href="css/estilos.css">
  <script src="js/${p.fichero}" defer></script>
</head>
<body>
${p.html.split('\n').map(l => '  ' + l).join('\n')}
</body>`;

export function crearEjercicio(paginaId, n = 5, azar = Math.random) {
  const pagina = PAGINAS.find(p => p.id === paginaId) || PAGINAS[0];
  const resto = [...pagina.fallos], fallos = [];
  while (fallos.length < n && resto.length) {
    const f = resto.splice(Math.floor(azar() * resto.length), 1)[0];
    if (!fallos.some(x => x.grupo === f.grupo)) fallos.push(f);
  }
  let js = pagina.js;
  for (const f of fallos) js = js.replace(f.bien, () => f.mal);
  return { pagina, js, fallos };
}

// ---------- El arnés: lo que rodea al script del alumno dentro del iframe ----------
const CSS_ARNES = `
#__ventanas { margin: 8px 16px 12px; display: grid; gap: 6px; max-width: 440px; }
.__v { border: 1px solid #b9b9b9; border-radius: 8px; padding: 5px 10px; background: #f6f6f6; box-shadow: 0 2px 6px rgba(0,0,0,.18); font: 14px Arial, sans-serif; color: #222; }
.__v b { display: block; font-size: 11px; color: #666; margin-bottom: 2px; }
.__v .__campo { display: inline-block; min-width: 90px; margin-left: 8px; border: 1px solid #1a73e8; border-radius: 4px; padding: 1px 8px; background: #fff; min-height: 1.2em; vertical-align: middle; }
.__v .__ok { display: inline-block; margin-left: 8px; background: #1a73e8; color: #fff; border-radius: 12px; padding: 2px 12px; font-size: 12px; }
#__envio { margin: 10px 0; padding: 6px 12px; border-radius: 6px; font: 700 13px Arial, sans-serif; color: #fff; background: #14532d; }
#__envio.no { background: #8a1c1c; }`;

// Antes del script del alumno: consola, errores con su línea, y prompt, alert y confirm de mentira (no abren ventanas).
const ARNES_ANTES = `(function () {
  var C = __CONF__;
  var enviar = function (tipo, datos) { try { parent.postMessage({ tallerJS: C.id, tipo: tipo, datos: datos }, '*'); } catch (e) {} };
  var texto = function (v) { if (typeof v === 'string') return v; if (v === undefined) return 'undefined'; if (v === null) return 'null';
    try { return typeof v === 'object' ? JSON.stringify(v) : String(v); } catch (e) { return String(v); } };
  var sal = { consola: [], alertas: [], errores: [] };
  // Como mucho 300 líneas de consola: un bucle desbocado no debe llenar la memoria ni atascar la página
  var log = function () { if (sal.consola.length >= 300) return; var t = Array.prototype.map.call(arguments, texto).join(' ');
    if (sal.consola.length === 299) t = '… (demasiadas líneas: la consola deja de escribir)'; sal.consola.push(t); enviar('log', t); };
  console.log = log; console.info = log; console.warn = log; console.error = log;
  window.onerror = function (msg, src, linea) { var l = linea - C.off, e = { mensaje: String(msg), linea: l >= 1 && l <= C.lineas ? l : null }; sal.errores.push(e); enviar('error', e); return true; };
  window.__v = 0;
  var caja = null;
  var pinta = function (titulo, t, campo, boton) {
    if (!C.visible) return;
    if (!caja) { caja = document.createElement('div'); caja.id = '__ventanas'; (document.body || document.documentElement).appendChild(caja); }
    var v = document.createElement('div'); v.className = '__v';
    var b = document.createElement('b'); b.textContent = titulo; v.appendChild(b);
    v.appendChild(document.createTextNode(t));
    if (campo !== undefined) { var c = document.createElement('div'); c.className = '__campo'; c.textContent = campo === null ? '(Cancelar)' : campo; v.appendChild(c); }
    if (boton) { var o = document.createElement('div'); o.className = '__ok'; o.textContent = boton; v.appendChild(o); }
    caja.appendChild(v);
  };
  var k = 0;
  window.prompt = function (p) { var r = k < C.entradas.length ? C.entradas[k++] : null; pinta('Esta página dice (prompt)', texto(p), r); return r; };
  window.alert = function (t) { sal.alertas.push(texto(t)); pinta('Esta página dice (alert)', texto(t), undefined, 'Aceptar'); };
  window.confirm = function (t) { pinta('Esta página dice (confirm)', texto(t), undefined, 'Aceptar'); return true; };
  window.__arnes = { C: C, enviar: enviar, sal: sal };
})();`;

// Después: ejecuta la prueba (si la hay) y manda el resultado; en la página a la vista, avisa de si el formulario se envía.
const ARNES_DESPUES = `(function () {
  var A = window.__arnes, C = A.C;
  if (C.prueba !== null) {
    var r = {};
    try { (new Function('r', C.prueba))(r); } catch (e) { r.fallo = String(e); }
    A.enviar('resultado', { r: r, consola: A.sal.consola, alertas: A.sal.alertas, errores: A.sal.errores });
    return;
  }
  document.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('a')) ev.preventDefault(); });
  document.addEventListener('submit', function (ev) {
    var enviado = !ev.defaultPrevented; ev.preventDefault();
    var b = document.getElementById('__envio'); if (!b) { b = document.createElement('div'); b.id = '__envio'; if (ev.target && ev.target.after) ev.target.after(b); else document.body.appendChild(b); }
    b.className = enviado ? '' : 'no';
    b.textContent = enviado ? '✓ El formulario se ha enviado (la página iría a gracias.html)' : '✗ El formulario NO se ha enviado';
  });
  var ult = document.querySelector('#__ventanas .__v:last-child'); if (ult) window.scrollTo(0, document.documentElement.scrollHeight);
  A.enviar('listo', null);
})();`;

const sinCierre = t => t.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
/** Freno de bucles: si un for o un while da más de 2000 vueltas, se corta con un error en vez de colgar la pestaña. */
const conFreno = js => js.replace(/\b(for|while)\s*\(([^\n]*)\)\s*\{/g, m => m + ' if (++__v > 2000) throw new Error("Bucle sin fin: la condición no deja nunca de cumplirse");');

/**
 * El documento que se carga en el iframe. opc.id identifica los mensajes; opc.entradas son las respuestas a los prompt;
 * opc.prueba, el código de la prueba (null = página a la vista, sin prueba).
 */
export function documento(pagina, js, opc = {}) {
  const conf = { id: opc.id || '', off: '__OFF__', lineas: js.split('\n').length, entradas: (opc.entradas || []).map(String), visible: opc.prueba === undefined || opc.prueba === null,
    prueba: opc.prueba === undefined ? null : opc.prueba };
  const antes = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>${pagina.titulo}</title><style>${pagina.css}${CSS_ARNES}</style>` +
    `<script>${ARNES_ANTES.replace('__CONF__', () => sinCierre(JSON.stringify(conf)))}</script></head><body>${pagina.html}\n<script>\n`;
  const off = antes.split('\n').length - 1;   // líneas que hay antes de la primera línea del script del alumno
  return antes.replace('"__OFF__"', String(off)) + sinCierre(conFreno(js)) + `\n</script><script>${ARNES_DESPUES}</script></body></html>`;
}

let serie = 0;
/**
 * Ejecuta todas las pruebas de la página con ese script, cada una en un iframe nuevo dentro de «caja» (fuera de la vista).
 * Devuelve { clave: { r, consola, alertas, errores } }. Una prueba que no contesta a tiempo queda como { tiempo: true }.
 */
export function probar(caja, pagina, js, espera = 2500) {
  return new Promise(resolver => {
    const claves = Object.keys(pagina.pruebas), R = {}, marcos = {}, tanda = 'p' + (++serie) + '-';
    let hecho = false;
    const fin = () => { if (hecho) return; hecho = true; clearTimeout(reloj); removeEventListener('message', oir);
      for (const k of claves) { if (!R[k]) R[k] = { r: {}, consola: [], alertas: [], errores: [], tiempo: true }; marcos[k].remove(); }
      resolver(R); };
    const oir = ev => { const d = ev.data; if (!d || typeof d.tallerJS !== 'string' || !d.tallerJS.startsWith(tanda) || d.tipo !== 'resultado') return;
      const k = d.tallerJS.slice(tanda.length); if (!marcos[k] || ev.source !== marcos[k].contentWindow) return;
      R[k] = d.datos; if (claves.every(c => R[c])) fin(); };
    addEventListener('message', oir);
    const reloj = setTimeout(fin, espera);
    for (const k of claves) {
      const p = pagina.pruebas[k], m = document.createElement('iframe');
      m.setAttribute('sandbox', 'allow-scripts'); m.setAttribute('aria-hidden', 'true'); m.tabIndex = -1;
      m.srcdoc = documento(pagina, js, { id: tanda + k, entradas: p.entradas || [], prueba: p.codigo || '' });
      marcos[k] = m; caja.append(m);
    }
  });
}

/** Qué fallos están ya arreglados, según los resultados de las pruebas. */
export const juzgar = (fallos, R) => fallos.map(f => { try { return !!f.ok(R); } catch (e) { return false; } });
/**
 * ¿Se comporta el script igual que el modelo en todas las pruebas? (por si al arreglar algo se rompe otra cosa).
 * En la consola se admiten líneas de más: los console.log que el alumno añada para depurar no cuentan como diferencia.
 */
const contiene = (mias, modelo) => { let i = 0; for (const l of mias) if (i < modelo.length && l === modelo[i]) i++; return i === modelo.length; };
export const igual = (Ra, Rm) => Object.keys(Rm).every(k => { const a = Ra[k], m = Rm[k];
  return !!a && !a.tiempo === !m.tiempo && JSON.stringify(a.r) === JSON.stringify(m.r) && JSON.stringify(a.alertas) === JSON.stringify(m.alertas) &&
    (a.errores || []).length === (m.errores || []).length && contiene(a.consola || [], m.consola || []); });
