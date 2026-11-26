// pasos-css.js — Guion de la clase animada «Mi primera hoja de estilos» (Tema 3 de Aplicaciones web, secciones 1 y 2).
// Usa el mismo motor que la clase del Tema 2 (escena.js). Cada paso: { sesion, nombre, texto, hacer(ctx), mal?(ctx), tituloMal, textoMal }.
// hacer() tiene que funcionar también en modo instantáneo (ctx.rapido): ahí no hay ratón ni bocadillos.
// Textos, valores y ejemplos sacados de los apuntes del Tema 3 (secciones 1 y 2). Lo que no está en ellos, comentado.
import { ARCHIVOS_T2, CARPETAS_T2 } from './sitio-t2.js';

export const SESIONES_CSS = [
  'Sesión 1 · Introducción a CSS',
  'Sesión 2 · Cajas, Flexbox y diseño adaptable',
];

const IDX = 'index.html', CSS = 'css/estilos.css';
const PAGINAS = ['index.html', 'ficha.html', 'horario.html', 'inscripcion.html'];
const LINK = '  <link rel="stylesheet" href="css/estilos.css">\n';

const BODY = 'body {\n  color: #333333;\n  background-color: #f4f6f8;\n}\n';
const HEADER = 'header {\n  background-color: #1f4f9c;\n  color: white;\n  padding: 16px;\n}\n';
const CLASE_ID = '.destacado {\n  background-color: #fbeccd;\n  padding: 8px;\n  font-weight: bold;\n}\n#pie {\n  background-color: #eeeeee;\n  padding: 8px;\n  font-size: 14px;\n}\n';
const NAV = 'nav {\n  background-color: #dbe6f6;\n  padding: 10px 16px;\n}\nnav a {\n  color: #1f4f9c;\n  font-weight: bold;\n  text-decoration: none;\n}\nnav a:hover {\n  text-decoration: underline;\n}\n';
const TARJETA = '.tarjeta {\n  background-color: white;\n  border: 1px solid #c9d5df;\n  border-radius: 8px;\n  padding: 16px;\n}\n';
// Las tarjetas del apartado 5 de la Sección 2. Los apuntes solo dan el texto de la primera; de las otras dos, el título.
const TARJETAS_HTML = `    <h2>Mis páginas</h2>
    <div class="tarjetas">
      <div class="tarjeta">
        <h3>Mi ficha</h3>
        <p>Quién soy, mis aficiones y un vídeo de montaje.</p>
        <a href="ficha.html">Ver la ficha</a>
      </div>
      <div class="tarjeta">
        <h3>Mi horario</h3>
        <p>Las clases del lunes y del martes.</p>
        <a href="horario.html">Ver el horario</a>
      </div>
      <div class="tarjeta">
        <h3>Torneo</h3>
        <p>La inscripción al torneo del instituto.</p>
        <a href="inscripcion.html">Inscribirme</a>
      </div>
    </div>
`;
const FLEX = 'nav {\n  display: flex;\n  gap: 20px;\n}\n.tarjetas {\n  display: flex;\n  gap: 16px;\n}\n';
const IMG = 'img {\n  max-width: 100%;\n  height: auto;\n}\n';
const MEDIA = '@media (max-width: 600px) {\n  nav {\n    flex-direction: column;\n    gap: 8px;\n  }\n  h1 {\n    font-size: 22px;\n  }\n  .tarjetas {\n    flex-direction: column;\n  }\n}\n';

// Burbuja junto a una línea del CSS
const enCss = (ctx, texto, mensaje, tipo = '', ms = 2400) => ctx.burbuja(mensaje, { linea: ctx.lineaDe(CSS, texto) }, tipo, ms);

/* ---------- Paneles de F12 ---------- */
const pestanas = (h, activa) => h('div.tw-dt-tabs', ...['Elementos', 'Estilos', 'Calculado'].map(t => t === activa ? h('b', t) : h('span', t)));
// Estilos: lista de reglas [{ sel, origen?, hereda?, decl: [[prop, valor, tachada?]] }]
const estilos = (elemento, reglas) => (doc, h) => h('div.tw-dt-panel-caja', { style: 'display:flex;flex-direction:column;min-height:0;flex:1' },
  pestanas(h, 'Estilos'),
  h('div.tw-dt-panel',
    h('div.tw-dt-hereda', 'Elemento seleccionado: ', h('b', elemento)),
    ...reglas.map(r => [
      r.hereda ? h('div.tw-dt-hereda', 'Heredado de ', h('b', r.hereda)) : null,
      h('div.tw-dt-regla', h('span.origen', 'estilos.css'), h('span.sel', r.sel), ' {',
        ...r.decl.map(([p, v, t]) => h('div.decl' + (t ? '.tachada' : ''), h('span.p', p), ': ', h('span.v', v), ';')), '}'),
    ]).flat()));
// Calculado: la caja de un elemento con sus medidas de verdad, sacadas de la vista
const calculado = (sel, i = 0) => (doc, h) => {
  const e = doc && doc.querySelectorAll(sel)[i];
  const caja = h('div.tw-dt-panel');
  if (e) {
    const cs = doc.defaultView.getComputedStyle(e), n = p => Math.round(parseFloat(cs[p]) * 10) / 10;
    const r = e.getBoundingClientRect();
    const ancho = r.width - n('paddingLeft') - n('paddingRight') - n('borderLeftWidth') - n('borderRightWidth');
    const alto = r.height - n('paddingTop') - n('paddingBottom') - n('borderTopWidth') - n('borderBottomWidth');
    const capa = (cls, nombre, lado, dentro) => h('div.' + cls, h('i', nombre), h('b', String(lado)), dentro);
    caja.append(
      h('div.tw-dt-hereda', 'Elemento seleccionado: ', h('b', sel.replace(/^\./, 'div.'))),
      h('div.tw-caja', capa('m', 'margin', n('marginTop'), capa('b', 'border', n('borderTopWidth'), capa('pd', 'padding', n('paddingTop'),
        h('div.c', `${Math.round(ancho * 10) / 10} × ${Math.round(alto * 10) / 10}`))))),
      h('p.tw-dt-total', `Ancho en pantalla: ${Math.round(r.width * 10) / 10} px`));
  }
  return h('div', { style: 'display:flex;flex-direction:column;min-height:0;flex:1' }, pestanas(h, 'Calculado'), caja);
};

export const PASOS_CSS = [
  /* ===================== Sesión 1 ===================== */
  {
    sesion: 0, nombre: 'Copia web-t2 y crea la hoja',
    texto: 'Copiamos la carpeta web-t2 y la llamamos web-t3: así no estropeamos lo que ya entregamos. Dentro creamos la carpeta css y, en ella, el fichero estilos.css. En el navegador todavía no cambia nada: la página aún no sabe que la hoja existe.',
    async hacer(ctx) {
      ctx.burbuja('Copiamos web-t2 y la llamamos web-t3', 'explorador');
      ctx.raiz('web-t3');
      if (!ctx.rapido) await ctx.esperar(900);
      await ctx.carpeta('css');
      await ctx.nuevo(CSS, '');
      await ctx.escribir(CSS, null, '/* Estilos de mi sitio web */\n');
      await ctx.guardar();
      ctx.burbuja('css/estilos.css: la hoja de estilos', 'explorador');
      await ctx.ver(IDX);
    },
    tituloMal: 'Se guarda como estilos.css.txt',
    textoMal: 'Si al guardar se cuela la extensión .txt, el fichero se llama estilos.css.txt. Cuando lo enlacemos, el navegador buscará estilos.css, no lo encontrará y no saldrá ningún error. Mira siempre el nombre completo en el explorador de VS Code.',
    async mal(ctx) {
      ctx.raiz('web-t3');
      await ctx.carpeta('css');
      await ctx.nuevo('css/estilos.css.txt', '');
      await ctx.escribir('css/estilos.css.txt', null, '/* Estilos de mi sitio web */\n');
      await ctx.guardar();
      ctx.burbuja('estilos.css.txt: el navegador no lo usará como hoja de estilos', 'explorador', 'peligro', 3200);
      await ctx.ver(IDX);
    },
  },
  {
    sesion: 0, nombre: 'Enlaza la hoja con <link>',
    texto: 'Para probar, en la hoja ponemos el fondo de body en amarillo claro (lightyellow). En index.html, dentro del head y debajo del title, escribimos el <link>. Debe verse el fondo amarillo claro. Ponemos el mismo <link> en las otras tres páginas: una sola hoja para todo el sitio.',
    async hacer(ctx) {
      await ctx.escribir(CSS, null, 'body { background-color: lightyellow; }\n');
      await ctx.guardar();
      await ctx.escribir(IDX, '</title>\n', LINK);
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('Fondo amarillo claro: la hoja está enlazada', { css: 'body' });
      if (!ctx.rapido) await ctx.esperar(1600);
      for (const p of PAGINAS.slice(1)) await ctx.pegar(p, '</title>\n', LINK);
      await ctx.guardar();
      await ctx.abrir(IDX);
    },
    tituloMal: 'href="estilos.css": falta la carpeta',
    textoMal: 'El fichero está dentro de la carpeta css, pero el href dice solo estilos.css. El navegador lo busca junto a index.html, no lo encuentra y no avisa: la página se queda blanca. Comprueba que la ruta coincide con la carpeta y el nombre, mayúsculas incluidas.',
    async mal(ctx) {
      await ctx.escribir(CSS, null, 'body { background-color: lightyellow; }\n');
      await ctx.guardar();
      await ctx.escribir(IDX, '</title>\n', '  <link rel="stylesheet" href="estilos.css">\n');
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('No cambia nada… y no sale ningún error', { css: 'body' }, 'peligro', 3200);
    },
  },
  {
    sesion: 0, nombre: 'La primera regla de verdad',
    texto: 'Cambiamos la prueba por la primera regla de verdad: en body, el color del texto (#333333) y el de fondo (#f4f6f8). Debe verse el fondo gris muy claro y el texto gris oscuro, casi negro.',
    async hacer(ctx) {
      await ctx.cambiar(CSS, 'body { background-color: lightyellow; }\n', BODY);
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('Fondo gris muy claro', { css: 'main' });
    },
    tituloMal: 'Falta un punto y coma',
    textoMal: 'Sin el ; detrás de color: #333333, el navegador junta esa línea con la siguiente y no entiende ninguna de las dos: se pierden el color del texto y el fondo. No sale ningún aviso.',
    async mal(ctx) {
      await ctx.cambiar(CSS, 'body { background-color: lightyellow; }\n', BODY.replace('#333333;', '#333333'));
      await ctx.guardar();
      await ctx.ver(IDX);
      enCss(ctx, 'color: #333333', 'Aquí falta el ;', 'peligro', 3000);
      ctx.burbuja('El fondo sigue blanco: se han perdido las dos líneas', { css: 'main' }, 'peligro', 3200);
    },
  },
  {
    sesion: 0, nombre: 'Las partes de una regla',
    texto: 'La cabecera: fondo azul (#1f4f9c), letra blanca y 16 px de relleno (el relleno lo vemos en la Sesión 2). Una regla tiene selector (header) y llaves; dentro, declaraciones: propiedad (color), dos puntos, valor (white) y punto y coma. Debe verse la cabecera azul con «Mi sitio web» en blanco.',
    async hacer(ctx) {
      await ctx.escribir(CSS, null, HEADER);
      await ctx.guardar();
      await ctx.ver(IDX);
      if (ctx.rapido) return;
      for (const [txt, msg] of [['header {', 'Selector: a qué se aplica'], ['color: white;', 'Propiedad, dos puntos, valor y punto y coma']]) {
        await ctx.senalar(CSS, txt);
        enCss(ctx, txt, msg, '', 2000);
        await ctx.esperar(1700);
      }
      ctx.burbuja('Cabecera azul y letra blanca', { css: 'header' });
    },
    tituloMal: 'colour en vez de color',
    textoMal: 'Las propiedades van en inglés de Estados Unidos: color, no colour. El navegador no la conoce, la ignora sin avisar y el texto de la cabecera sigue gris oscuro sobre el azul.',
    async mal(ctx) {
      await ctx.escribir(CSS, null, HEADER.replace('color: white', 'colour: white'));
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('«Mi sitio web» sigue gris oscuro', { css: 'header' }, 'peligro', 3200);
    },
  },
  {
    sesion: 0, nombre: 'Una clase y un id',
    texto: 'En el HTML ponemos class="destacado" al párrafo y id="pie" al footer. En el CSS, la clase empieza por punto (.destacado) y el id por almohadilla (#pie). Debe verse el párrafo con fondo amarillo claro y en negrita, y el pie con fondo gris y letra más pequeña.',
    async hacer(ctx) {
      await ctx.cambiar(IDX, '<p>Estudio', '<p class="destacado">Estudio');
      await ctx.cambiar(IDX, '<footer>', '<footer id="pie">');
      await ctx.guardar();
      await ctx.escribir(CSS, null, CLASE_ID);
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.marcar({ css: '.destacado, #pie' });
      ctx.burbuja('.destacado', { css: '.destacado' });
    },
    tituloMal: '.Destacado con mayúscula y # pie con espacio',
    textoMal: 'Las clases y los id distinguen mayúsculas: .Destacado no selecciona class="destacado". Y entre la almohadilla y el nombre no va espacio. Las dos reglas se ignoran: el párrafo y el pie se quedan sin estilo.',
    async mal(ctx) {
      await ctx.cambiar(IDX, '<p>Estudio', '<p class="destacado">Estudio');
      await ctx.cambiar(IDX, '<footer>', '<footer id="pie">');
      await ctx.guardar();
      await ctx.escribir(CSS, null, CLASE_ID.replace('.destacado', '.Destacado').replace('#pie', '# pie'));
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('Sin estilo: .Destacado no es .destacado', { css: '.destacado' }, 'peligro', 3200);
    },
  },
  {
    sesion: 0, nombre: 'Dentro de nav y al pasar el ratón',
    texto: 'nav a (con un espacio) son los enlaces que están dentro de nav: azules, en negrita y sin subrayar. nav a:hover se aplica mientras el ratón está encima. Debe verse el menú sobre una franja azul clara y, al pasar el ratón por un enlace, que se subraya.',
    async hacer(ctx) {
      await ctx.escribir(CSS, null, NAV);
      await ctx.guardar();
      await ctx.ver(IDX);
      await ctx.hover('nav a', 1);
      ctx.burbuja('Con el ratón encima, se subraya', { css: 'nav a', i: 1 });
    },
    tituloMal: 'nav.a, con punto',
    textoMal: 'Con punto, nav.a quiere decir «un nav con la clase a», y no hay ninguno: la regla no se aplica y los enlaces siguen con el azul de siempre y subrayados. Un carácter cambia todo.',
    async mal(ctx) {
      await ctx.escribir(CSS, null, NAV.replace('nav a {', 'nav.a {'));
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('Los enlaces no cambian', { css: 'nav a', i: 1 }, 'peligro', 3200);
    },
  },
  {
    sesion: 0, nombre: 'Colores',
    texto: 'Un color se escribe con su nombre (white), en hexadecimal con 6 cifras (#1f4f9c) o con 3 (#fff es #ffffff), o con rgb(31, 79, 156), que es el mismo azul. Probamos a cambiarlos en la cabecera: debe verse exactamente igual, porque son los mismos colores. Luego lo dejamos como estaba.',
    async hacer(ctx) {
      await ctx.cambiar(CSS, 'background-color: #1f4f9c;\n  color: white;', 'background-color: rgb(31, 79, 156);\n  color: #fff;');
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('Igual que antes: rgb(31, 79, 156) es #1f4f9c y #fff es white', { css: 'header' }, '', 3400);
      if (!ctx.rapido) await ctx.esperar(3000);
      await ctx.cambiar(CSS, 'background-color: rgb(31, 79, 156);\n  color: #fff;', 'background-color: #1f4f9c;\n  color: white;');
      await ctx.guardar();
      await ctx.ver(IDX);
    },
    tituloMal: 'color: 1f4f9c, sin la almohadilla',
    textoMal: 'Sin la # el navegador no sabe que es un color hexadecimal: ignora la declaración y los enlaces del menú vuelven al azul de siempre.',
    async mal(ctx) {
      await ctx.cambiar(CSS, 'nav a {\n  color: #1f4f9c;', 'nav a {\n  color: 1f4f9c;');
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('Los enlaces vuelven al azul de siempre', { css: 'nav a', i: 1 }, 'peligro', 3200);
    },
  },
  {
    sesion: 0, nombre: 'Medidas',
    texto: 'Las medidas llevan la unidad pegada al número: px (píxeles, fija), % (del elemento que lo contiene), em (respecto a su propia letra) y rem (respecto a la letra de la página, normalmente 16 px). Ponemos el h1 a 28px: debe verse un poco más pequeño. 1.75rem da lo mismo, porque 1,75 × 16 = 28.',
    async hacer(ctx) {
      await ctx.escribir(CSS, null, 'h1 {\n  font-size: 28px;\n}\n');
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('28 px', { css: 'h1' });
      if (ctx.rapido) return;
      await ctx.esperar(1800);
      await ctx.cambiar(CSS, 'font-size: 28px;', 'font-size: 1.75rem;');
      await ctx.guardar(); await ctx.ver(IDX);
      ctx.burbuja('1.75rem: el mismo tamaño', { css: 'h1' });
      await ctx.esperar(2000);
      await ctx.cambiar(CSS, 'font-size: 1.75rem;', 'font-size: 28px;');
      await ctx.guardar(); await ctx.ver(IDX);
    },
    tituloMal: 'font-size: 28 px y padding: 12',
    textoMal: 'Entre el número y la unidad no va espacio, y una medida sin unidad no vale (solo el 0). Las dos se ignoran: el título vuelve a su tamaño normal, más grande, y la cabecera se queda sin relleno, con el texto pegado al borde.',
    async mal(ctx) {
      await ctx.escribir(CSS, null, 'h1 {\n  font-size: 28 px;\n}\n');
      await ctx.cambiar(CSS, 'color: white;\n  padding: 16px;', 'color: white;\n  padding: 12;');
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('Cabecera sin relleno', { css: 'header' }, 'peligro', 3000);
      ctx.burbuja('Título más grande', { css: 'h1' }, 'peligro', 3000);
    },
  },
  {
    sesion: 0, nombre: 'Texto y fuentes',
    texto: 'font-family pone el tipo de letra: se ponen varios por si falta el primero y se acaba con uno genérico. line-height separa las líneas, text-align: center centra el pie y list-style: none quita las viñetas. El text-decoration: none de los enlaces ya lo pusimos en el paso 6. Debe verse la letra Arial en toda la página, el pie centrado y, en la ficha, la lista de aficiones sin viñetas.',
    async hacer(ctx) {
      await ctx.cambiar(CSS, 'body {\n  color: #333333;', 'body {\n  font-family: Arial, sans-serif;\n  color: #333333;');
      await ctx.cambiar(CSS, 'background-color: #f4f6f8;\n}', 'background-color: #f4f6f8;\n  line-height: 1.5;\n}');
      await ctx.cambiar(CSS, 'background-color: #eeeeee;\n  padding: 8px;', 'background-color: #eeeeee;\n  text-align: center;\n  padding: 8px;');
      await ctx.escribir(CSS, null, 'ul {\n  list-style: none;\n}\n');
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('Arial en toda la página: se hereda de body', { css: 'main p' });
      ctx.marcar({ css: '#pie' });
      if (ctx.rapido) return;
      await ctx.esperar(2200);
      await ctx.ver('ficha.html');
      ctx.burbuja('Aficiones sin viñetas', { css: 'ul' });
      await ctx.esperar(2200);
      await ctx.ver(IDX);
    },
    tituloMal: 'text-decoration: off',
    textoMal: 'off no es un valor de text-decoration: para quitar algo se usa none. El navegador lo ignora sin avisar y los enlaces del menú vuelven a salir subrayados.',
    async mal(ctx) {
      await ctx.cambiar(CSS, 'body {\n  color: #333333;', 'body {\n  font-family: Arial, sans-serif;\n  color: #333333;');
      await ctx.cambiar(CSS, 'background-color: #f4f6f8;\n}', 'background-color: #f4f6f8;\n  line-height: 1.5;\n}');
      await ctx.cambiar(CSS, 'background-color: #eeeeee;\n  padding: 8px;', 'background-color: #eeeeee;\n  text-align: center;\n  padding: 8px;');
      await ctx.escribir(CSS, null, 'ul {\n  list-style: none;\n}\n');
      await ctx.cambiar(CSS, 'text-decoration: none;', 'text-decoration: off;');
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('Subrayados otra vez', { css: 'nav a', i: 1 }, 'peligro', 3200);
    },
  },
  {
    sesion: 0, nombre: 'La cascada: quién gana',
    texto: 'Algunas propiedades se heredan: «Mi sitio web» está dentro de header y hereda su color blanco (y la letra de body). Cuando dos reglas chocan, gana la más concreta (en línea > id > clase > etiqueta) y, si tienen la misma fuerza, la que está más abajo. Se ve en F12 > Elementos > Estilos: lo que pierde sale tachado.',
    async hacer(ctx) {
      await ctx.ver(IDX);
      ctx.panel(estilos('header > p', [
        { hereda: 'header', sel: 'header', decl: [['color', 'white']] },
        { hereda: 'body', sel: 'body', decl: [['font-family', 'Arial, sans-serif'], ['color', '#333333', true], ['line-height', '1.5']] },
      ]));
      ctx.marcar({ css: 'header p' }, 2600);
      ctx.burbuja('Blanco heredado de header; el gris de body sale tachado', { css: 'header p' }, '', 3600);
    },
    tituloMal: 'p { color: green } y .destacado { color: purple }: ¿cuál gana?',
    textoMal: 'El párrafo destacado sale morado: .destacado es una clase y gana a p, que es una etiqueta. En F12, el green sale tachado. Aunque cambies el orden, sigue ganando .destacado: el orden solo decide cuando tienen la misma fuerza. Fíjate también en «Mi sitio web»: ahora es verde, porque una regla para p gana a cualquier color heredado.',
    async mal(ctx) {
      await ctx.escribir(CSS, null, 'p {\n  color: green;\n}\n.destacado {\n  color: purple;\n}\n');
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.panel(estilos('p.destacado', [
        { sel: '.destacado', decl: [['color', 'purple']] },
        { sel: '.destacado', decl: [['background-color', '#fbeccd'], ['padding', '8px'], ['font-weight', 'bold']] },
        { sel: 'p', decl: [['color', 'green', true]] },
      ]));
      ctx.burbuja('Gana .destacado: morado', { css: '.destacado' }, 'peligro', 3400);
    },
  },

  /* ===================== Sesión 2 ===================== */
  {
    sesion: 1, nombre: 'El modelo de caja',
    texto: 'Cada elemento es una caja con cuatro capas: contenido, relleno (padding), borde (border) y margen (margin). Añadimos al inicio un título y tres tarjetas, y les damos fondo blanco, un borde de 1 px, esquinas redondeadas y 16 px de relleno. Debe verse cada tarjeta con su marco gris. En F12 > Calculado se ve la caja con sus medidas.',
    async hacer(ctx) {
      await ctx.escribir(IDX, 'en el instituto.</p>\n', TARJETAS_HTML, { ms: 2200 });
      await ctx.guardar();
      await ctx.escribir(CSS, null, TARJETA);
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.panel(calculado('.tarjeta'));
      ctx.burbuja('Borde, relleno y contenido', { css: '.tarjeta' });
    },
    tituloMal: 'border: 1px #c9d5df, sin estilo',
    textoMal: 'Un borde necesita tres cosas: grosor, estilo y color. Sin el estilo (solid, dashed, dotted) no se dibuja: las tarjetas se quedan sin marco.',
    async mal(ctx) {
      await ctx.escribir(IDX, 'en el instituto.</p>\n', TARJETAS_HTML, { ms: 1200 });
      await ctx.guardar();
      await ctx.escribir(CSS, null, TARJETA.replace('1px solid #c9d5df', '1px #c9d5df'));
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('Sin marco', { css: '.tarjeta' }, 'peligro', 3200);
    },
  },
  {
    sesion: 1, nombre: 'Valores abreviados',
    texto: 'padding y margin admiten de 1 a 4 valores separados por espacios. Uno: los cuatro lados (margin: 0 en body quita el hueco de alrededor). Dos: arriba y abajo, y los lados (padding: 10px 16px del menú). Tres: arriba, los lados y abajo (margin: 0 0 8px en los h3). Cuatro: como las agujas del reloj, arriba, derecha, abajo e izquierda. Debe verse la página pegada a los bordes de la ventana.',
    async hacer(ctx) {
      await ctx.cambiar(CSS, 'body {\n  font-family', 'body {\n  margin: 0;\n  font-family');
      await ctx.cambiar(CSS, 'h1 {\n  font-size: 28px;\n}', 'h1 {\n  font-size: 28px;\n  margin: 0;\n}');
      await ctx.escribir(CSS, null, 'main {\n  padding: 16px;\n}\n.tarjeta h3 {\n  margin: 0 0 8px;\n  color: #1f4f9c;\n}\n');
      await ctx.guardar();
      await ctx.ver(IDX);
      if (ctx.rapido) return;
      for (const [txt, msg] of [['margin: 0;', '1 valor: los cuatro lados'], ['padding: 10px 16px;', '2 valores: arriba y abajo · los lados'], ['margin: 0 0 8px;', '3 valores: arriba · lados · abajo']]) {
        await ctx.senalar(CSS, txt);
        enCss(ctx, txt, msg, '', 2000);
        await ctx.esperar(1800);
      }
      ctx.burbuja('Sin hueco alrededor de la página', { css: 'header' });
    },
    tituloMal: 'padding: 10px, 20px, con coma',
    textoMal: 'Los valores van separados por espacios, no por comas. Con la coma se ignora la declaración entera y el menú se queda sin relleno, con los enlaces pegados al borde.',
    async mal(ctx) {
      await ctx.cambiar(CSS, 'body {\n  font-family', 'body {\n  margin: 0;\n  font-family');
      await ctx.cambiar(CSS, 'h1 {\n  font-size: 28px;\n}', 'h1 {\n  font-size: 28px;\n  margin: 0;\n}');
      await ctx.escribir(CSS, null, 'main {\n  padding: 16px;\n}\n.tarjeta h3 {\n  margin: 0 0 8px;\n  color: #1f4f9c;\n}\n');
      await ctx.cambiar(CSS, 'padding: 10px 16px;', 'padding: 10px, 20px;');
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('Menú sin relleno', { css: 'nav' }, 'peligro', 3200);
    },
  },
  {
    sesion: 1, nombre: 'box-sizing: border-box',
    texto: 'Por defecto, width es solo el contenido: el relleno y el borde se suman por fuera. Probamos con width: 260px y padding: 12px: en Calculado la tarjeta mide 260 + 12 + 12 + 1 + 1 = 286 px. Con * { box-sizing: border-box; } al principio de la hoja, width incluye relleno y borde: mide 260 px justos. Al final quitamos la prueba.',
    async hacer(ctx) {
      await ctx.cambiar(CSS, 'border-radius: 8px;\n  padding: 16px;', 'border-radius: 8px;\n  padding: 12px;\n  width: 260px;');
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.panel(calculado('.tarjeta'));
      if (!ctx.rapido) { ctx.burbuja('260 + 12 + 12 + 1 + 1 = 286 px', { css: '.tarjeta' }, '', 3400); await ctx.esperar(3200); }
      await ctx.escribir(CSS, '/* Estilos de mi sitio web */\n', '* {\n  box-sizing: border-box;\n}\n');
      await ctx.guardar();
      await ctx.ver(IDX);
      if (!ctx.rapido) { ctx.burbuja('Con border-box: 260 px justos', { css: '.tarjeta' }, '', 3400); await ctx.esperar(3200); }
      await ctx.cambiar(CSS, 'padding: 12px;\n  width: 260px;', 'padding: 16px;');
      await ctx.guardar();
      await ctx.ver(IDX);
    },
  },
  {
    sesion: 1, nombre: 'Centrar main',
    texto: 'Para ver el efecto ponemos el navegador como una pantalla de escritorio de 1100 px. max-width: 900px deja el main en 900 px como mucho y margin: 0 auto reparte lo que sobra a los lados. Debe verse el contenido centrado, con hueco gris a izquierda y derecha; la cabecera, el menú y el pie siguen de lado a lado.',
    async hacer(ctx) {
      await ctx.pantalla('escritorio');
      await ctx.ver(IDX);
      await ctx.cambiar(CSS, 'main {\n  padding: 16px;\n}', 'main {\n  max-width: 900px;\n  margin: 0 auto;\n  padding: 16px;\n}');
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.marcar({ css: 'main' }, 2600);
      ctx.burbuja('main centrado: 900 px como mucho', { css: 'main' });
    },
    tituloMal: 'text-align: center',
    textoMal: 'text-align: center centra el texto dentro de su caja, pero la caja sigue ocupando todo el ancho. Para centrar la caja hacen falta un ancho máximo y margin: 0 auto.',
    async mal(ctx) {
      await ctx.pantalla('escritorio');
      await ctx.cambiar(CSS, 'main {\n  padding: 16px;\n}', 'main {\n  text-align: center;\n  padding: 16px;\n}');
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.marcar({ css: 'main' }, 2600);
      ctx.burbuja('El texto centrado, pero la caja de lado a lado', { css: 'main' }, 'peligro', 3400);
    },
  },
  {
    sesion: 1, nombre: 'Bloque y en línea',
    texto: 'display dice cómo se coloca cada caja. block (h1, p, div, header…) empieza en una línea nueva y ocupa todo el ancho; inline (a, span, strong) va dentro del texto y ocupa solo lo suyo; inline-block va en la línea pero admite ancho y alto; none la esconde. div es una caja de bloque sin significado y span, una en línea. Probamos display: block en los enlaces del menú: debe verse cada uno en su línea. Luego lo quitamos.',
    async hacer(ctx) {
      await ctx.ver(IDX);
      if (!ctx.rapido) {
        ctx.marcar({ css: '.tarjeta' }, 2200); ctx.burbuja('div: bloque, todo el ancho', { css: '.tarjeta' }, '', 2400); await ctx.esperar(2400);
        ctx.marcar({ css: 'main p a, .tarjeta a' }, 2200); ctx.burbuja('a: en línea, solo lo que mide su texto', { css: '.tarjeta a' }, '', 2400); await ctx.esperar(2400);
      }
      await ctx.cambiar(CSS, 'text-decoration: none;\n}', 'text-decoration: none;\n  display: block;\n}');
      await ctx.guardar();
      await ctx.ver(IDX);
      if (!ctx.rapido) { ctx.burbuja('display: block: cada enlace en su línea', { css: 'nav' }, '', 3000); await ctx.esperar(3000); }
      await ctx.cambiar(CSS, 'text-decoration: none;\n  display: block;\n}', 'text-decoration: none;\n}');
      await ctx.guardar();
      await ctx.ver(IDX);
    },
    tituloMal: 'display: inline block, sin guion',
    textoMal: 'El valor es inline-block, con guion. Sin él no existe: el navegador lo ignora y el menú se queda igual que estaba.',
    async mal(ctx) {
      await ctx.cambiar(CSS, 'text-decoration: none;\n}', 'text-decoration: none;\n  display: inline block;\n}');
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('No cambia nada', { css: 'nav' }, 'peligro', 3000);
    },
  },
  {
    sesion: 1, nombre: 'Flexbox: menú y tarjetas en fila',
    texto: 'display: flex en una caja pone a sus hijos en fila. En el menú, con 20 px de hueco (gap): ya no hacen falta las barras | del HTML. Con las tarjetas, igual: display: flex en .tarjetas, el padre, y flex: 1 en cada .tarjeta para que se repartan el ancho. Debe verse en el escritorio el menú y las tarjetas en fila. En el móvil (380 px), las tarjetas quedan estrechísimas: lo arreglamos en el paso 18.',
    async hacer(ctx) {
      await ctx.pantalla('escritorio');
      for (const a of ['Inicio</a>', 'Mi ficha</a>', 'Mi horario</a>']) await ctx.cambiar(IDX, a + ' |', a);
      await ctx.guardar();
      await ctx.cambiar(CSS, '.tarjeta {\n  background-color', '.tarjeta {\n  flex: 1;\n  background-color');
      await ctx.escribir(CSS, null, FLEX);
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('Menú y tarjetas en fila', { css: '.tarjetas' });
      if (ctx.rapido) { await ctx.pantalla('movil'); await ctx.ver(IDX); return; }
      await ctx.esperar(2600);
      await ctx.pantalla('movil');
      await ctx.ver(IDX);
      ctx.burbuja('En el móvil, estrechísimas', { css: '.tarjetas' }, 'peligro', 3000);
    },
    tituloMal: 'display: flex en cada .tarjeta',
    textoMal: 'display: flex se pone en el padre, el que contiene. Puesto en cada .tarjeta, lo que se coloca en fila es lo de dentro: el título, el texto y el enlace de cada tarjeta. Y las tarjetas siguen una debajo de otra.',
    async mal(ctx) {
      await ctx.pantalla('escritorio');
      for (const a of ['Inicio</a>', 'Mi ficha</a>', 'Mi horario</a>']) await ctx.cambiar(IDX, a + ' |', a);
      await ctx.guardar();
      await ctx.escribir(CSS, null, FLEX.replace('.tarjetas {', '.tarjeta {'));
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('Título, texto y enlace en fila, dentro de cada tarjeta', { css: '.tarjeta' }, 'peligro', 3400);
    },
  },
  {
    sesion: 1, nombre: 'La etiqueta viewport',
    texto: 'La etiqueta viewport ya venía en el esqueleto que hace VS Code con ! + Tab: le dice al móvil que use su ancho de verdad en vez de imitar una pantalla de ordenador. Y con img { max-width: 100%; height: auto; } ninguna imagen se sale de su caja. Debe verse la página a tamaño normal en el móvil de 380 px.',
    async hacer(ctx) {
      await ctx.pantalla('movil');
      await ctx.ver(IDX);
      await ctx.senalar(IDX, '<meta name="viewport" content="width=device-width, initial-scale=1.0">');
      ctx.burbuja('Ya venía con ! + Tab', { linea: ctx.lineaDe(IDX, 'name="viewport"') });
      if (!ctx.rapido) await ctx.esperar(2200);
      await ctx.escribir(CSS, null, IMG);
      await ctx.guardar();
      await ctx.ver(IDX);
      ctx.burbuja('Tamaño normal en el móvil', { css: 'h1' });
    },
    tituloMal: 'Sin la etiqueta viewport',
    textoMal: 'Sin viewport, el móvil hace como si fuera una pantalla de ordenador y luego la encoge para que quepa: se ve todo en miniatura y hay que hacer zoom para leer.',
    async mal(ctx) {
      await ctx.pantalla('movil');
      const c = ctx.E.archivos.get(IDX);
      ctx.poner(IDX, c.replace('  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n', ''));
      await ctx.abrir(IDX);
      await ctx.ver(IDX);
      ctx.burbuja('Todo en miniatura', { css: 'main' }, 'peligro', 3200);
    },
  },
  {
    sesion: 1, nombre: '@media: la versión para el móvil',
    texto: 'Una @media aplica sus reglas solo si se cumple la condición: aquí, pantallas de 600 px o menos. Va al final de la hoja y lleva dos parejas de llaves. Se prueba con F12 y Ctrl + Mayús + M (modo dispositivo). Debe verse en el escritorio todo igual que antes y, en el móvil, el menú y las tarjetas en columna y el título más pequeño.',
    async hacer(ctx) {
      await ctx.escribir(CSS, null, MEDIA, { ms: 2200 });
      await ctx.guardar();
      await ctx.pantalla('escritorio');
      await ctx.ver(IDX);
      if (!ctx.rapido) { ctx.burbuja('Más de 600 px: todo igual', { css: '.tarjetas' }, '', 2600); await ctx.esperar(2600); }
      if (!ctx.rapido) { ctx.burbuja('F12 y Ctrl + Mayús + M: modo dispositivo', 'url', '', 2600); await ctx.esperar(2200); }
      await ctx.pantalla('movil');
      await ctx.ver(IDX);
      ctx.burbuja('Menú y tarjetas en columna', { css: '.tarjetas' });
    },
    tituloMal: 'La @media al principio de la hoja',
    textoMal: 'Las reglas que van debajo pisan a las de la @media: en el móvil, el título sigue a 28 px y el hueco del menú a 20 px. La @media va siempre al final de la hoja.',
    async mal(ctx) {
      await ctx.escribir(CSS, '/* Estilos de mi sitio web */\n', MEDIA, { ms: 1600 });
      await ctx.guardar();
      await ctx.pantalla('movil');
      await ctx.ver(IDX);
      ctx.burbuja('El título sigue a 28 px', { css: 'h1' }, 'peligro', 3200);
    },
  },
];

// El punto de partida: la carpeta web-t2 tal como quedó al terminar el Tema 2
function inicial(E) {
  for (const [n, c] of Object.entries(ARCHIVOS_T2)) E.archivos.set(n, c);
  for (const [n, f] of Object.entries(CARPETAS_T2)) E.carpetas.set(n, f.slice());
  E.abierto = IDX; E.pestanas = [IDX];
  E.nav = { tipo: 'archivo', archivo: IDX };
}

export const CLASE_CSS = {
  pasos: PASOS_CSS, sesiones: SESIONES_CSS, raiz: 'web-t2', inicial,
  etiqueta: 'Tema 3 · Hojas de estilo y scripts de navegador', h1: 'Mi primera hoja de estilos, paso a paso',
  lead: 'Partimos de la web del Tema 2 y le damos aspecto con CSS: la hoja enlazada, reglas y selectores, colores, medidas y texto, la cascada, el modelo de caja, Flexbox y la versión para el móvil.',
  inicio: { titulo: 'Mi primera hoja de estilos', texto: 'Partimos de la carpeta web-t2 del tema anterior: cuatro páginas que funcionan, pero en blanco y negro. Pulsa Siguiente (→) para empezar. Cada paso se queda en pantalla hasta que pulses Siguiente.' },
  fin: { titulo: '¡Hoja de estilos terminada!', texto: 'Una sola hoja enlazada en las cuatro páginas: colores, letra, clase e id, menú con :hover, tarjetas con su caja, contenido centrado, Flexbox y una @media para el móvil. Es el ejemplo completo del apartado 5 de la Sección 2.' },
};
