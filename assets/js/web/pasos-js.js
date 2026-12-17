// pasos-js.js — Guion de la clase animada «Mi primer script» (Tema 3 de Aplicaciones web, secciones 3 y 4).
// Usa el mismo motor que las otras dos clases (escena.js), con cfg.scripts: el navegador ejecuta de verdad los scripts
// enlazados; la consola, los errores (con el texto que da el navegador) y las ventanas de alert y prompt se dibujan.
// Cada paso: { sesion, nombre, texto, hacer(ctx), mal?(ctx), tituloMal, textoMal }.
// hacer() tiene que funcionar también en modo instantáneo (ctx.rapido): ahí no hay ratón, ventanas ni bocadillos.
// Textos, ejemplos y valores sacados de los apuntes del Tema 3 (secciones 3 y 4). Lo que no está en ellos, comentado.
import { ARCHIVOS_T3, CARPETAS_T3 } from './sitio-t3.js';

export const SESIONES_JS = [
  'Sesión 1 · Introducción a JavaScript',
  'Sesión 2 · Funciones, DOM, eventos y validación',
];

const IDX = 'index.html', CSS = 'css/estilos.css';
const NOTAS = 'js/notas.js', NOTAS_HTML = 'notas.html';
const INS = 'inscripcion.html', INS_JS = 'js/inscripcion.js';

// notas.html: los apuntes solo dicen «el esqueleto, el <link> y el <script>». El h1 y el párrafo son de esta clase.
const ESQUELETO = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Calculadora de notas</title>
  <link rel="stylesheet" href="css/estilos.css">
</head>
<body>
  <main>
    <h1>Calculadora de notas</h1>
    <p>Abre la consola con F12 para ver lo que escribe el script.</p>
  </main>
</body>
</html>
`;
const TRAS_LINK = 'href="css/estilos.css">\n';
const SCRIPT_NOTAS = '  <script src="js/notas.js" defer></script>\n';
const PRIMER_LOG = 'console.log("El script notas.js se ha cargado");\n';
const COMENTARIO = '// Calculadora de la nota de un tema: práctico 70 % + test 30 %\n';
const VARIABLES = '\nconst nombre = "Lucía";\nconst practico = 6;\nconst aciertos = 9;\n';
const LOG_VARIABLES = 'console.log(nombre, practico, aciertos);\n';
const NOTA = '\nlet nota = practico * 0.7 + aciertos * 0.2;\nconsole.log("Nota calculada:", nota);\n';
const P_NOMBRE = 'const nombre = prompt("¿Cómo te llamas?");';
const P_PRACTICO = 'const practico = Number(prompt("Nota del examen práctico (de 0 a 10)"));';
const P_ACIERTOS = 'const aciertos = Number(prompt("Aciertos del test (de 0 a 15)"));';
const SI = '\nif (nota >= 5) {\n  alert(`${nombre}, has aprobado con un ${nota.toFixed(2)}`);\n} else {\n  alert(`${nombre}, tienes un ${nota.toFixed(2)}: te toca recuperar`);\n}\n';
const BUCLE = '\n// Tabla de multiplicar del 7 en la consola\nfor (let i = 1; i <= 10; i++) {\n  console.log(`7 x ${i} = ${7 * i}`);\n}\n';
const FUNCION = 'function calcularNota(practico, aciertos) {\n  return practico * 0.7 + aciertos * 0.2;\n}\n\n';

const LUCIA = ['Lucía', '6', '9'];        // el ejemplo de los apuntes: aprueba con un 6.00
const SUSPENSO = ['Lucía', '3', '6'];     // el otro camino del if: 3.30

const SCRIPT_INS = '  <script src="js/inscripcion.js" defer></script>\n';
const P_MENSAJE = '      <p id="mensaje"></p>\n';
const BOTON_ENVIAR = '      <button type="submit">';
const C_MENSAJE = 'const mensaje = document.querySelector("#mensaje");\n';
const PRUEBA_DOM = '\nmensaje.style.color = "green";\nmensaje.textContent = "Rellena el formulario para apuntarte al torneo.";\n';
const CLASE_ERROR = '.error {\n  color: #c2412d;\n  font-weight: bold;\n}\n';
const MOSTRAR = 'function mostrarError(texto) {\n  mensaje.textContent = texto;\n  mensaje.classList.add("error");\n}\n';
const LLAMADA = '\nmostrarError("Esto es una prueba");\n';
const BOTON_TEMA = '    <button id="boton-tema">Cambiar tema</button>\n';
// Los apuntes dicen «una clase .oscuro en el CSS (fondo negro y letra clara)»; los valores son de esta clase.
const CLASE_OSCURO = '.oscuro {\n  background-color: #222222;\n  color: white;\n}\n';
const C_BOTON = 'const boton = document.querySelector("#boton-tema");\n';
const CLIC = '\nboton.addEventListener("click", function () {\n  document.body.classList.toggle("oscuro");\n});\n';
const C_FORM = 'const formulario = document.querySelector("form");\nconst nombre = document.querySelector("#nombre");\n';
const AVISO_NOMBRE = '    mostrarError("Escribe tu nombre completo (al menos 3 letras).");\n  }';
const ENVIO = `\nformulario.addEventListener("submit", function (evento) {\n  const texto = nombre.value.trim();\n  if (texto.length < 3) {\n    evento.preventDefault();\n${AVISO_NOMBRE}\n});\n`;
const APELLIDOS = ' else if (!texto.includes(" ")) {\n    evento.preventDefault();\n    mostrarError("Escribe también tus apellidos.");\n  }';
const TEXTAREA = '<textarea id="comentarios" name="comentarios"></textarea>';
const TEXTAREA_200 = '<textarea id="comentarios" name="comentarios" maxlength="200"></textarea>\n        <small id="contador">0 / 200</small>';
const C_CONTADOR = 'const comentarios = document.querySelector("#comentarios");\nconst contador = document.querySelector("#contador");\n';
const CONTAR = '\ncomentarios.addEventListener("input", function () {\n  contador.textContent = comentarios.value.length + " / 200";\n});\n';

// Bocadillo junto a una línea del fichero que está abierto en el editor
const enLinea = (ctx, fichero, texto, mensaje, tipo = '', ms = 2600) => ctx.burbuja(mensaje, { linea: ctx.lineaDe(fichero, texto) }, tipo, ms);
// Bocadillo sobre la consola de F12
const enConsola = (ctx, mensaje, tipo = '', ms = 3000) => ctx.burbuja(mensaje, { dom: ctx.f12 }, tipo, ms);
const pausa = (ctx, ms) => ctx.rapido ? null : ctx.esperar(ms);

// Rellena lo que HTML obliga a rellenar (required) para que el envío llegue a nuestro script
async function rellenar(ctx, nombre) {
  await ctx.teclearEn('#nombre', nombre);
  await ctx.teclearEn('#correo', 'lucia@ejemplo.es');
  await ctx.casilla('#normas');
}
async function pulsarEnviar(ctx) {
  await ctx.irA('button[type=submit]');
  await ctx.clic({ css: 'button[type=submit]' });
  return ctx.enviar();
}

export const PASOS_JS = [
  /* ===================== Sesión 1 · Sección 3 ===================== */
  {
    sesion: 0, nombre: 'Crea la carpeta js y el script',
    texto: 'Seguimos en la carpeta web-t3. Dentro creamos la carpeta js y, en ella, el fichero notas.js con una sola instrucción: console.log, que escribe un mensaje en la consola del navegador. En la página no cambia nada: todavía ninguna página sabe que el script existe.',
    async hacer(ctx) {
      await ctx.carpeta('js');
      await ctx.nuevo(NOTAS, '');
      await ctx.escribir(NOTAS, null, PRIMER_LOG);
      await ctx.guardar();
      ctx.burbuja('js/notas.js: nuestro primer script', 'explorador');
      await ctx.ver(IDX);
    },
    tituloMal: 'Se guarda como notas.js.txt',
    textoMal: 'Si al guardar se cuela la extensión .txt, el fichero se llama notas.js.txt. Cuando lo enlacemos, el navegador buscará notas.js y no lo encontrará. Mira siempre el nombre completo en el explorador de VS Code.',
    async mal(ctx) {
      await ctx.carpeta('js');
      await ctx.nuevo('js/notas.js.txt', '');
      await ctx.escribir('js/notas.js.txt', null, PRIMER_LOG);
      await ctx.guardar();
      ctx.burbuja('notas.js.txt: el navegador no lo usará como script', 'explorador', 'peligro', 3200);
      await ctx.ver(IDX);
    },
  },
  {
    sesion: 0, nombre: 'Enlaza el script con <script>',
    texto: 'Creamos notas.html con el esqueleto (! + Tab) y el <link> a la hoja de estilos. En el head escribimos la etiqueta <script> con el src del fichero y defer, que le dice al navegador: «ejecútalo cuando termines de leer el HTML». Abrimos la página y pulsamos F12 > Consola: debe verse el mensaje, con el fichero y la línea que lo ha escrito.',
    async hacer(ctx) {
      await ctx.nuevo(NOTAS_HTML, '');
      ctx.burbuja('! + Tab: el esqueleto', { linea: 1 });
      await ctx.pegar(NOTAS_HTML, null, ESQUELETO);
      await ctx.escribir(NOTAS_HTML, TRAS_LINK, SCRIPT_NOTAS);
      await ctx.guardar();
      ctx.consola();
      await ctx.ver(NOTAS_HTML);
      enConsola(ctx, 'F12 > Consola: aquí escribe console.log');
    },
    tituloMal: 'src="notas.js": falta la carpeta',
    textoMal: 'El fichero está dentro de la carpeta js, pero el src dice solo notas.js. El navegador lo busca junto a notas.html y no lo encuentra. La página se ve igual, pero en la consola sale un error rojo con el nombre del fichero. Si tu script no hace nada, mira primero la consola y comprueba la ruta del src.',
    async mal(ctx) {
      await ctx.nuevo(NOTAS_HTML, '');
      await ctx.pegar(NOTAS_HTML, null, ESQUELETO);
      await ctx.escribir(NOTAS_HTML, TRAS_LINK, '  <script src="notas.js" defer></script>\n');
      await ctx.guardar();
      ctx.consola();
      await ctx.ver(NOTAS_HTML);
      enConsola(ctx, 'No encuentra notas.js: el script no se ejecuta', 'peligro', 3400);
    },
  },
  {
    sesion: 0, nombre: 'La consola también sirve para probar',
    texto: 'En la consola se puede escribir código y pulsar Intro para probarlo al momento: 2 + 3 responde 5. Cuidado con el +: con números suma, pero si alguno es un texto (va entre comillas), los pega: "5" + 3 da 53. Number("5") convierte el texto en número y entonces sí suma: 8. Y typeof dice de qué tipo es un dato: string es texto.',
    async hacer(ctx) {
      ctx.consola();
      await ctx.ver(NOTAS_HTML);
      await ctx.teclear('2 + 3');
      await ctx.teclear('"5" + 3');
      enConsola(ctx, 'No ha sumado: ha pegado el 5 y el 3');
      await pausa(ctx, 1600);
      await ctx.teclear('Number("5") + 3');
      await ctx.teclear('typeof "16"');
    },
    tituloMal: 'consol.log: falta una letra',
    textoMal: 'consol no existe. En la consola sale un error rojo que dice qué pasa (is not defined: ese nombre no existe) y dónde: notas.js, línea 1. En la consola de verdad, al hacer clic en ese fichero:línea te lleva a la línea del error. Los errores salen en inglés: apúntate los más comunes.',
    async mal(ctx) {
      await ctx.cambiar(NOTAS, 'console.log', 'consol.log');
      await ctx.guardar();
      ctx.consola();
      await ctx.ver(NOTAS_HTML);
      enConsola(ctx, 'Error rojo: dice qué pasa y en qué línea', 'peligro', 3400);
      await pausa(ctx, 1800);
      await ctx.senalar(NOTAS, 'consol.log');
    },
  },
  {
    sesion: 0, nombre: 'Variables: const y let',
    texto: 'Una variable es una caja con nombre donde se guarda un dato para usarlo después. Con const el valor no cambia nunca; con let puede cambiar (la usaremos en el paso siguiente). Guardamos un texto, que va entre comillas, y dos números. Arriba ponemos un comentario: lo que va detrás de // no se ejecuta. console.log puede escribir varios datos separados por comas.',
    async hacer(ctx) {
      await ctx.escribir(NOTAS, PRIMER_LOG, COMENTARIO, { antes: true });
      await ctx.escribir(NOTAS, null, VARIABLES + LOG_VARIABLES);
      await ctx.guardar();
      ctx.consola();
      await ctx.ver(NOTAS_HTML);
      enConsola(ctx, 'Lo que hay dentro de las tres cajas');
    },
    tituloMal: 'Nombre no es nombre',
    textoMal: 'JavaScript distingue mayúsculas de minúsculas: Nombre y nombre son dos variables distintas. La caja se llama Nombre y, al pedir nombre, el navegador dice que no existe (is not defined). El script se para en esa línea: lo de antes sí se ha ejecutado.',
    async mal(ctx) {
      await ctx.escribir(NOTAS, PRIMER_LOG, COMENTARIO, { antes: true });
      await ctx.escribir(NOTAS, null, VARIABLES.replace('const nombre', 'const Nombre') + LOG_VARIABLES);
      await ctx.guardar();
      ctx.consola();
      await ctx.ver(NOTAS_HTML);
      enConsola(ctx, 'nombre is not defined: se llama Nombre', 'peligro', 3400);
      await pausa(ctx, 1600);
      await ctx.senalar(NOTAS, 'const Nombre');
    },
  },
  {
    sesion: 0, nombre: 'Operadores: calcula la nota',
    texto: 'El práctico vale el 70 % y cada acierto del test, 0,2 puntos. Multiplicamos con el asterisco, sumamos y guardamos el resultado en la variable nota. Con un 6 y 9 aciertos, la consola dice 5.999999999999999 y no 6: los ordenadores guardan algunos decimales de forma aproximada. Lo arreglaremos al enseñar la nota.',
    async hacer(ctx) {
      await ctx.cambiar(NOTAS, LOG_VARIABLES, NOTA);
      await ctx.guardar();
      ctx.consola();
      await ctx.ver(NOTAS_HTML);
      enConsola(ctx, 'Casi 6: los decimales se guardan de forma aproximada');
    },
    tituloMal: 'Decimales con coma: 0,7',
    textoMal: 'En JavaScript los decimales llevan punto, no coma. Con la coma el navegador no entiende la línea. Como es un error de escritura, no ejecuta nada del script: ni siquiera el primer console.log, que estaba bien.',
    async mal(ctx) {
      await ctx.cambiar(NOTAS, LOG_VARIABLES, NOTA.replace('0.7', '0,7').replace('0.2', '0,2'));
      await ctx.guardar();
      ctx.consola();
      await ctx.ver(NOTAS_HTML);
      enConsola(ctx, 'Error de escritura: no se ejecuta nada', 'peligro', 3400);
      await pausa(ctx, 1600);
      await ctx.senalar(NOTAS, '0,7');
    },
  },
  {
    sesion: 0, nombre: 'Pregunta los datos con prompt',
    texto: 'En vez de escribir los datos en el script, se los pedimos al usuario con prompt, que abre una ventana y devuelve lo que se escriba. Lo devuelve siempre como texto, así que las dos notas las convertimos con Number. Contestamos Lucía, 6 y 9: la consola dice lo mismo que antes.',
    async hacer(ctx) {
      await ctx.cambiar(NOTAS, 'const nombre = "Lucía";', P_NOMBRE);
      await ctx.cambiar(NOTAS, 'const practico = 6;', P_PRACTICO);
      await ctx.cambiar(NOTAS, 'const aciertos = 9;', P_ACIERTOS);
      await ctx.guardar();
      ctx.responder(LUCIA);
      ctx.consola();
      await ctx.ver(NOTAS_HTML);
      enConsola(ctx, 'La misma nota, ahora con lo que ha escrito el usuario');
    },
    tituloMal: 'El texto del prompt, sin comillas',
    textoMal: 'Un texto va siempre entre comillas. Sin ellas, el navegador intenta leer ¿Cómo te llamas? como si fueran instrucciones y no las entiende. Es otro error de escritura: no se ejecuta nada y no sale ninguna ventana.',
    async mal(ctx) {
      await ctx.cambiar(NOTAS, 'const nombre = "Lucía";', 'const nombre = prompt(¿Cómo te llamas?);');
      await ctx.guardar();
      ctx.responder(LUCIA);
      ctx.consola();
      await ctx.ver(NOTAS_HTML);
      enConsola(ctx, 'No sale ninguna ventana', 'peligro', 3400);
      await pausa(ctx, 1600);
      await ctx.senalar(NOTAS, 'prompt(¿Cómo te llamas?)');
    },
  },
  {
    sesion: 0, nombre: 'Decide con if y else',
    texto: 'Con if el script decide: si la nota es 5 o más, avisa de que has aprobado; si no (else), de que toca recuperar. El aviso sale con alert; su texto va entre comillas invertidas (la tecla a la derecha de la P) para meter las variables con ${ }, y toFixed(2) enseña la nota con dos decimales. Probamos los dos caminos: 6 y 9 aciertos, y después 3 y 6.',
    async hacer(ctx) {
      await ctx.escribir(NOTAS, null, SI, { ms: 1800 });
      await ctx.guardar();
      ctx.responder(LUCIA);
      ctx.consola();
      await ctx.ver(NOTAS_HTML, { prisa: true });
      await pausa(ctx, 500);
      ctx.burbuja('Ahora, con un 3 y 6 aciertos', 'url');
      ctx.responder(SUSPENSO);
      await ctx.ver(NOTAS_HTML, { prisa: true, dejar: true });
      enLinea(ctx, NOTAS, '} else {', 'Esta vez se ha ido por el else');
    },
    tituloMal: 'Comillas normales en vez de invertidas',
    textoMal: 'Las plantillas con ${ } solo funcionan entre comillas invertidas. Con comillas normales, el navegador escribe el texto tal cual, con los símbolos, y no da ningún error: el fallo solo se ve en el aviso.',
    async mal(ctx) {
      await ctx.escribir(NOTAS, null, SI.replace('`${nombre}, has aprobado con un ${nota.toFixed(2)}`', '"${nombre}, has aprobado con un ${nota.toFixed(2)}"'), { ms: 1800 });
      await ctx.guardar();
      ctx.responder(LUCIA);
      ctx.consola();
      await ctx.ver(NOTAS_HTML, { prisa: true, dejar: true });
      enLinea(ctx, NOTAS, 'alert("${nombre}', 'Comillas normales: no cambia las variables por su valor', 'peligro', 3400);
    },
  },
  {
    sesion: 0, nombre: 'Repite con for',
    texto: 'El bucle for repite un bloque. Entre paréntesis lleva tres partes separadas por punto y coma: dónde empieza el contador (i = 1), hasta cuándo sigue (i <= 10) y cuánto aumenta en cada vuelta (i++ suma 1). Escribe en la consola la tabla del 7, de 7 x 1 = 7 a 7 x 10 = 70. Con esto, notas.js es el ejemplo completo de los apuntes.',
    async hacer(ctx) {
      await ctx.escribir(NOTAS, null, BUCLE, { ms: 1800 });
      await ctx.guardar();
      ctx.responder(LUCIA);
      ctx.consola();
      await ctx.ver(NOTAS_HTML, { prisa: true });
      enConsola(ctx, 'Diez vueltas: una línea por cada una');
    },
    tituloMal: 'i < 10: falta la última vuelta',
    textoMal: 'Con < en vez de <=, el bucle sigue mientras i sea menor que 10: la vuelta del 10 no se hace y la tabla se queda en 7 x 9 = 63. No hay error rojo: el script hace exactamente lo que le has dicho.',
    async mal(ctx) {
      await ctx.escribir(NOTAS, null, BUCLE.replace('i <= 10', 'i < 10'), { ms: 1800 });
      await ctx.guardar();
      ctx.responder(LUCIA);
      ctx.consola();
      await ctx.ver(NOTAS_HTML, { prisa: true });
      enConsola(ctx, 'Se queda en 7 x 9 = 63', 'peligro', 3400);
    },
  },

  /* ===================== Sesión 2 · Sección 4 ===================== */
  {
    sesion: 1, nombre: 'Una función: calcularNota',
    texto: 'Una función es un bloque de código con nombre. Primero se define (function) y después se llama escribiendo su nombre con paréntesis. Los datos le llegan por los parámetros, y con return devuelve el resultado. Pasamos la cuenta de la nota a la función calcularNota: si un día cambia la forma de calcularla, se cambia en un solo sitio. La probamos en la consola con un 10 y 15 aciertos.',
    async hacer(ctx) {
      await ctx.escribir(NOTAS, 'let nota = ', FUNCION, { antes: true });
      await ctx.cambiar(NOTAS, 'let nota = practico * 0.7 + aciertos * 0.2;', 'let nota = calcularNota(practico, aciertos);');
      await ctx.guardar();
      ctx.responder(LUCIA);
      ctx.consola();
      await ctx.ver(NOTAS_HTML, { prisa: true });
      await ctx.teclear('calcularNota(10, 15)');
      enConsola(ctx, 'La misma función, con otros datos');
    },
    tituloMal: 'Sin return, la función no devuelve nada',
    textoMal: 'La función hace la cuenta, pero sin return no devuelve el resultado: nota se queda en undefined, que quiere decir «sin valor». La consola lo enseña, el if se va por el else y, al pedirle toFixed a algo que no tiene valor, el script se para con un error rojo.',
    async mal(ctx) {
      await ctx.escribir(NOTAS, 'let nota = ', FUNCION.replace('return ', ''), { antes: true });
      await ctx.cambiar(NOTAS, 'let nota = practico * 0.7 + aciertos * 0.2;', 'let nota = calcularNota(practico, aciertos);');
      await ctx.guardar();
      ctx.responder(LUCIA);
      ctx.consola();
      await ctx.ver(NOTAS_HTML, { prisa: true });
      enConsola(ctx, 'Nota calculada: undefined', 'peligro', 3400);
    },
  },
  {
    sesion: 1, nombre: 'El DOM: busca un elemento y cámbialo',
    texto: 'Vamos a la página de inscripción. Añadimos un párrafo vacío con id="mensaje" encima del botón de enviar y enlazamos un script nuevo, js/inscripcion.js. En el script, document.querySelector busca el elemento con el mismo selector que en CSS (#mensaje). Con style le cambiamos un estilo y con textContent, el texto: lo que se ve lo ha escrito el script.',
    async hacer(ctx) {
      await ctx.nuevo(INS_JS, '');
      await ctx.escribir(INS_JS, null, '// Comprobaciones del formulario de inscripción\n');
      await ctx.guardar();
      await ctx.escribir(INS, BOTON_ENVIAR, P_MENSAJE, { antes: true });
      await ctx.escribir(INS, TRAS_LINK, SCRIPT_INS);
      await ctx.guardar();
      await ctx.escribir(INS_JS, null, C_MENSAJE + PRUEBA_DOM);
      await ctx.guardar();
      await ctx.ver(INS);
      await ctx.irA('#mensaje');
      ctx.marcar({ css: '#mensaje' }, 2600);
      ctx.burbuja('Este texto lo ha escrito el script', { css: '#mensaje' });
    },
    tituloMal: 'Sin defer: el script llega demasiado pronto',
    textoMal: 'Sin defer, un script del head se ejecuta antes de que el navegador haya leído el body: el párrafo todavía no existe, querySelector no encuentra nada y devuelve null. La línea siguiente intenta usarlo y sale el error Cannot read properties of null. Es el mismo error que si el selector está mal escrito (sin la almohadilla, o con otra mayúscula).',
    async mal(ctx) {
      await ctx.nuevo(INS_JS, '');
      await ctx.escribir(INS_JS, null, '// Comprobaciones del formulario de inscripción\n');
      await ctx.escribir(INS, BOTON_ENVIAR, P_MENSAJE, { antes: true });
      await ctx.escribir(INS, TRAS_LINK, SCRIPT_INS.replace(' defer', ''));
      await ctx.guardar();
      await ctx.escribir(INS_JS, null, C_MENSAJE + PRUEBA_DOM);
      await ctx.guardar();
      ctx.consola();
      await ctx.ver(INS);
      enConsola(ctx, 'null: no ha encontrado el párrafo', 'peligro', 3400);
      await pausa(ctx, 1600);
      await ctx.senalar(INS, '<script src="js/inscripcion.js"></script>');
    },
  },
  {
    sesion: 1, nombre: 'Mejor con una clase: classList',
    texto: 'En vez de cambiar los estilos uno a uno desde JavaScript, es mejor tener la clase preparada en el CSS y ponerla o quitarla con classList. Así el aspecto sigue en la hoja de estilos y el comportamiento, en el script. Creamos la clase .error (rojo y negrita) y se la ponemos al párrafo con classList.add.',
    async hacer(ctx) {
      await ctx.escribir(CSS, null, CLASE_ERROR);
      await ctx.guardar();
      await ctx.cambiar(INS_JS, 'mensaje.style.color = "green";', 'mensaje.classList.add("error");');
      await ctx.guardar();
      await ctx.ver(INS);
      await ctx.irA('#mensaje');
      ctx.burbuja('Rojo y negrita: la clase .error del CSS', { css: '#mensaje' });
    },
    tituloMal: 'classList.add(".error"): sobra el punto',
    textoMal: 'El punto es del selector de CSS. En classList se escribe solo el nombre de la clase. Con el punto, al párrafo se le pone una clase que se llama «.error» y que no coincide con ninguna regla: el texto sale sin color, y la consola no avisa.',
    async mal(ctx) {
      await ctx.escribir(CSS, null, CLASE_ERROR);
      await ctx.guardar();
      await ctx.cambiar(INS_JS, 'mensaje.style.color = "green";', 'mensaje.classList.add(".error");');
      await ctx.guardar();
      await ctx.ver(INS);
      await ctx.irA('#mensaje');
      ctx.burbuja('Sin color… y sin ningún error', { css: '#mensaje' }, 'peligro', 3400);
    },
  },
  {
    sesion: 1, nombre: 'Una función para avisar',
    texto: 'Como vamos a avisar de varias cosas, metemos las dos instrucciones en una función, mostrarError, que recibe el texto por un parámetro. Fíjate: al definirla, el mensaje desaparece de la página, porque definir una función no la ejecuta. Para que se ejecute hay que llamarla, y entonces sí aparece.',
    async hacer(ctx) {
      await ctx.cambiar(INS_JS, PRUEBA_DOM.replace('mensaje.style.color = "green";', 'mensaje.classList.add("error");'), '\n' + MOSTRAR);
      await ctx.guardar();
      await ctx.ver(INS);
      await ctx.irA('#mensaje');
      ctx.burbuja('Ya no sale: la función está definida, pero nadie la llama', { css: '#mensaje' }, '', 3000);
      await pausa(ctx, 2600);
      await ctx.escribir(INS_JS, null, LLAMADA);
      await ctx.guardar();
      await ctx.ver(INS);
      await ctx.irA('#mensaje');
      ctx.burbuja('Ahora sí: la hemos llamado', { css: '#mensaje' });
    },
    tituloMal: 'mostrarerror: el nombre no coincide',
    textoMal: 'El nombre de una función tiene que escribirse igual al definirla y al llamarla, mayúsculas incluidas. mostrarerror, todo en minúsculas, no existe: is not defined, el mismo error que con las variables.',
    async mal(ctx) {
      await ctx.cambiar(INS_JS, PRUEBA_DOM.replace('mensaje.style.color = "green";', 'mensaje.classList.add("error");'), '\n' + MOSTRAR);
      await ctx.escribir(INS_JS, null, LLAMADA.replace('mostrarError', 'mostrarerror'));
      await ctx.guardar();
      ctx.consola();
      await ctx.ver(INS);
      enConsola(ctx, 'mostrarerror is not defined', 'peligro', 3400);
      await pausa(ctx, 1600);
      await ctx.senalar(INS_JS, 'mostrarerror');
    },
  },
  {
    sesion: 1, nombre: 'Eventos: reaccionar a un clic',
    texto: 'Un evento es algo que pasa en la página: un clic, una tecla, un envío. Con addEventListener le decimos a un elemento: «cuando pase este evento, ejecuta esta función». Quitamos la prueba, añadimos un botón «Cambiar tema» y la clase .oscuro en el CSS. En el script, cada clic pone o quita esa clase en el body con classList.toggle. La función no se ejecuta hasta que alguien pulsa.',
    async hacer(ctx) {
      await ctx.cambiar(INS_JS, LLAMADA, '');
      await ctx.escribir(INS, '</h1>\n', BOTON_TEMA);
      await ctx.guardar();
      await ctx.escribir(CSS, null, CLASE_OSCURO);
      await ctx.guardar();
      await ctx.escribir(INS_JS, C_MENSAJE, C_BOTON);
      await ctx.escribir(INS_JS, null, CLIC);
      await ctx.guardar();
      await ctx.ver(INS);
      if (ctx.rapido) return;
      await ctx.pulsar('#boton-tema');
      ctx.burbuja('Un clic: el body tiene la clase oscuro', { css: '#boton-tema' });
      await ctx.esperar(2200);
      await ctx.pulsar('#boton-tema');
      ctx.burbuja('Otro clic: toggle la quita', { css: '#boton-tema' });
    },
    tituloMal: '"onclick" en vez de "click"',
    textoMal: 'En addEventListener el nombre del evento se escribe sin «on»: "click". Con "onclick" el navegador se queda esperando un evento que no existe: pulsas y no pasa nada, y la consola no dice nada porque no es un error.',
    async mal(ctx) {
      await ctx.cambiar(INS_JS, LLAMADA, '');
      await ctx.escribir(INS, '</h1>\n', BOTON_TEMA);
      await ctx.escribir(CSS, null, CLASE_OSCURO);
      await ctx.escribir(INS_JS, C_MENSAJE, C_BOTON);
      await ctx.escribir(INS_JS, null, CLIC.replace('"click"', '"onclick"'));
      await ctx.guardar();
      ctx.consola();
      await ctx.ver(INS);
      if (ctx.rapido) return;
      await ctx.pulsar('#boton-tema');
      await ctx.esperar(500);
      await ctx.pulsar('#boton-tema');
      enConsola(ctx, 'No pasa nada… y la consola está vacía', 'peligro', 3400);
    },
  },
  {
    sesion: 1, nombre: 'Validar al enviar: submit y preventDefault',
    texto: 'Lo que HTML no sabe comprobar lo hacemos en el evento submit del formulario. La función recibe un parámetro, evento. Si el nombre tiene menos de 3 letras, evento.preventDefault() cancela el envío y avisamos con mostrarError. trim() quita los espacios de los lados y length cuenta las letras. Con «Lu» no se envía; con «Lucía», sí.',
    async hacer(ctx) {
      await ctx.escribir(INS_JS, C_MENSAJE, C_FORM, { antes: true });
      await ctx.escribir(INS_JS, null, ENVIO, { ms: 2200 });
      await ctx.guardar();
      await ctx.ver(INS);
      if (ctx.rapido) return;
      await rellenar(ctx, 'Lu');
      await pulsarEnviar(ctx);
      ctx.marcar({ css: '#mensaje' }, 2600);
      ctx.burbuja('No se ha enviado, y dice por qué', { css: '#mensaje' });
      await ctx.esperar(2800);
      await ctx.irA('#nombre');
      await ctx.teclearEn('#nombre', 'Lucía');
      await pulsarEnviar(ctx);
      await ctx.vistaLista();
      ctx.burbuja('Con «Lucía», el formulario llega al servidor', { css: 'table' });
    },
    tituloMal: 'Sin preventDefault: avisa, pero se envía',
    textoMal: 'mostrarError escribe el aviso, pero nadie ha cancelado el envío: el navegador sigue con lo suyo y manda el formulario al servidor con el nombre mal. El aviso ni se llega a leer. Para que no se envíe hace falta evento.preventDefault().',
    async mal(ctx) {
      await ctx.escribir(INS_JS, C_MENSAJE, C_FORM, { antes: true });
      await ctx.escribir(INS_JS, null, ENVIO.replace('    evento.preventDefault();\n', ''), { ms: 2200 });
      await ctx.guardar();
      await ctx.ver(INS);
      if (ctx.rapido) return;
      await rellenar(ctx, 'Lu');
      await pulsarEnviar(ctx);
      await ctx.vistaLista();
      ctx.burbuja('¡Se ha enviado con «Lu»!', { css: 'table' }, 'peligro', 3400);
    },
  },
  {
    sesion: 1, nombre: 'Otra comprobación con else if',
    texto: 'Añadimos una segunda comprobación con else if: si el nombre no tiene ningún espacio, es que faltan los apellidos. includes(" ") dice si el texto contiene un espacio, y el signo ! delante le da la vuelta: «si NO incluye un espacio». Con «Lucía» ya no se envía; con «Lucía Martín», sí.',
    async hacer(ctx) {
      await ctx.escribir(INS_JS, AVISO_NOMBRE, APELLIDOS);
      await ctx.guardar();
      await ctx.ver(INS);
      if (ctx.rapido) return;
      await rellenar(ctx, 'Lucía');
      await pulsarEnviar(ctx);
      ctx.marcar({ css: '#mensaje' }, 2600);
      ctx.burbuja('Tiene más de 3 letras, pero faltan los apellidos', { css: '#mensaje' });
      await ctx.esperar(2800);
      await ctx.irA('#nombre');
      await ctx.teclearEn('#nombre', 'Lucía Martín');
      await pulsarEnviar(ctx);
      await ctx.vistaLista();
      ctx.burbuja('Nombre y apellido: enviado', { css: 'table' });
    },
    tituloMal: 'Sin el signo !: la comprobación al revés',
    textoMal: 'Sin el ! la condición dice «si incluye un espacio»: justo lo contrario. Ahora a quien escribe nombre y apellido no le deja enviar y le pide los apellidos, y a quien solo escribe «Lucía» le deja pasar.',
    async mal(ctx) {
      await ctx.escribir(INS_JS, AVISO_NOMBRE, APELLIDOS.replace('!texto', 'texto'));
      await ctx.guardar();
      await ctx.ver(INS);
      if (ctx.rapido) return;
      await rellenar(ctx, 'Lucía Martín');
      await pulsarEnviar(ctx);
      ctx.marcar({ css: '#mensaje' }, 2600);
      ctx.burbuja('¡Pero si ya los ha escrito!', { css: '#mensaje' }, 'peligro', 3400);
    },
  },
  {
    sesion: 1, nombre: 'El evento input: un contador de letras',
    texto: 'El evento input ocurre cada vez que cambia lo escrito en un campo. Al cuadro de comentarios le ponemos maxlength="200" y, debajo, un contador. En el script, comentarios.value es lo escrito y length, cuántas letras tiene: el contador cambia con cada letra. Con esto, inscripcion.js tiene el ejemplo completo de los apuntes y el botón del tema.',
    async hacer(ctx) {
      await ctx.cambiar(INS, TEXTAREA, TEXTAREA_200);
      await ctx.guardar();
      await ctx.escribir(INS_JS, C_MENSAJE, C_CONTADOR);
      await ctx.escribir(INS_JS, null, CONTAR);
      await ctx.guardar();
      await ctx.ver(INS);
      if (ctx.rapido) return;
      await ctx.irA('#comentarios');
      await ctx.teclearEn('#comentarios', 'Me apunto con mi equipo');
      ctx.marcar({ css: '#contador' }, 2600);
      ctx.burbuja('Ha contado letra a letra', { css: '#contador' });
      ctx.confeti();
    },
    tituloMal: 'comentarios.length: falta value',
    textoMal: 'Lo que hay escrito en un campo está en su propiedad value. comentarios es el cuadro, no el texto: el cuadro no tiene length, así que sale undefined («sin valor») y el contador pone «undefined / 200». No es un error rojo.',
    async mal(ctx) {
      await ctx.cambiar(INS, TEXTAREA, TEXTAREA_200);
      await ctx.escribir(INS_JS, C_MENSAJE, C_CONTADOR);
      await ctx.escribir(INS_JS, null, CONTAR.replace('comentarios.value.length', 'comentarios.length'));
      await ctx.guardar();
      await ctx.ver(INS);
      if (ctx.rapido) return;
      await ctx.irA('#comentarios');
      await ctx.teclearEn('#comentarios', 'Me apunto');
      ctx.marcar({ css: '#contador' }, 2600);
      ctx.burbuja('undefined / 200', { css: '#contador' }, 'peligro', 3400);
    },
  },
];

// El punto de partida: la carpeta web-t3 tal como quedó al terminar la clase de CSS
function inicial(E) {
  for (const [n, c] of Object.entries(ARCHIVOS_T3)) E.archivos.set(n, c);
  for (const [n, f] of Object.entries(CARPETAS_T3)) E.carpetas.set(n, f.slice());
  E.abierto = IDX; E.pestanas = [IDX];
  E.nav = { tipo: 'archivo', archivo: IDX };
}

export const CLASE_JS = {
  pasos: PASOS_JS, sesiones: SESIONES_JS, raiz: 'web-t3', inicial, scripts: true,
  etiqueta: 'Tema 3 · Hojas de estilo y scripts de navegador', h1: 'Mi primer script, paso a paso',
  lead: 'Partimos de la web con estilos y le damos comportamiento con JavaScript: el script enlazado, la consola, variables, operadores, prompt y alert, if y for, funciones, el DOM, los eventos y la validación del formulario.',
  inicio: { titulo: 'Mi primer script', texto: 'Partimos de la carpeta web-t3, con las cuatro páginas y su hoja de estilos: tienen contenido y buen aspecto, pero no hacen nada. Pulsa Siguiente (→) para empezar. Cada paso se queda en pantalla hasta que pulses Siguiente.' },
  fin: { titulo: '¡Scripts terminados!', texto: 'Dos scripts externos enlazados con defer: notas.js, que pregunta, calcula, decide y repite, e inscripcion.js, que busca elementos, reacciona a los clics, comprueba el formulario antes de enviarlo y cuenta las letras. Si algo falla: consola, mensaje de error y console.log.' },
};
