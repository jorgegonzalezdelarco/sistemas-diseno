// Muestra visual del tema aprendoprobando (modo claro Papel + modo oscuro, Lexend, logo Prisma Editorial,
// tabla de contraste WCAG AA, las 4 cajas funcionales del kit y fotograma 9:16 de vídeo).
// Uso: node scripts/muestra-aprendoprobando.mjs  →  docs/muestras/aprendoprobando.html
import { readFileSync, writeFileSync } from "node:fs";

const css = readFileSync("build/aprendoprobando.css", "utf8");
const video = JSON.parse(readFileSync("build/aprendoprobando-video.json", "utf8"));

const parseVars = (bloque) =>
  Object.fromEntries([...bloque.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

const raiz = css.split(":root {")[1].split("}")[0];
const oscuroBloque = css.split(':root[data-theme="dark"] {')[1].split("}")[0];
const claro = parseVars(raiz);
const oscuro = { ...claro, ...parseVars(oscuroBloque) };

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contraste = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

const paresClaro = [
  ["Texto sobre fondo claro", "foreground", "background"],
  ["Texto secundario sobre fondo", "muted-foreground", "background"],
  ["Botón principal", "primary-foreground", "primary"],
  ["Enlace / texto ámbar sobre fondo", "ambar-texto", "background"],
  ["Caja amarilla · etiqueta", "kit-modifica-etiqueta", "kit-modifica-bg"],
  ["Caja verde · etiqueta", "kit-prompt-etiqueta", "kit-prompt-bg"],
  ["Caja azul · etiqueta", "kit-ejemplo-etiqueta", "kit-ejemplo-bg"],
  ["Caja gris · etiqueta", "kit-revisa-etiqueta", "kit-revisa-bg"],
];

const paresOscuro = [
  ["Texto sobre fondo oscuro", "foreground", "background"],
  ["Texto secundario sobre oscuro", "muted-foreground", "background"],
  ["Botón principal ámbar", "primary-foreground", "primary"],
  ["Enlace / texto ámbar sobre oscuro", "ambar-texto", "background"],
  ["Caja amarilla oscura · etiqueta", "kit-modifica-etiqueta", "kit-modifica-bg"],
  ["Caja verde oscura · etiqueta", "kit-prompt-etiqueta", "kit-prompt-bg"],
];

const renderTabla = (pares, mapa) =>
  pares
    .map(([nombre, t, f]) => {
      const r = contraste(mapa[t], mapa[f]);
      return `<tr><td>${nombre}</td><td><span class="par" style="color:${mapa[t]};background:${mapa[f]}">Aa</span> <code>--${t}</code> / <code>--${f}</code></td><td class="${r >= 4.5 ? "ok" : "mal"}">${r.toFixed(2).replace(".", ",")}:1 ${r >= 4.5 ? "AA" : "revisar"}</td></tr>`;
    })
    .join("\n");

const clavesColor = [
  "background", "card", "secondary", "border", "foreground", "muted-foreground",
  "primary", "primary-fuerte", "ambar", "ambar-texto", "ambar-logo", "destructive",
  "kit-modifica-bg", "kit-prompt-bg", "kit-ejemplo-bg", "kit-revisa-bg",
];

const pastilla = (n, val) => `<div class="color"><div class="pastilla" style="background:${val}"></div><p class="nombre">${n}</p><p class="valor">${val}</p></div>`;

const logoSvg = (wing, spark, w1, w2) => `
<div class="logo-lockup">
  <svg style="margin-top:4px" width="46" height="46" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path d="M8 19L24.5 28.2Q29.5 31 29.5 36.8L29.5 56L8 44.5Z" fill="${wing}"/>
    <path d="M56 19L39.5 28.2Q34.5 31 34.5 36.8L34.5 56L56 44.5Z" fill="${wing}"/>
    <path d="M32 6.5Q33.2 15.8 42.5 17Q33.2 18.2 32 28.5Q30.8 18.2 21.5 17Q30.8 15.8 32 6.5Z" fill="${spark}"/>
  </svg>
  <span class="wordmark"><span style="color:${w1}">aprendo</span><span style="color:${w2};margin-left:0.13em">probando</span></span>
</div>`;

const cajasKit = () => `
<div class="kit-grid">
  <div class="kit-box" style="background:var(--kit-modifica-bg);border-color:var(--kit-modifica-borde)">
    <p class="kit-lbl" style="color:var(--kit-modifica-etiqueta)">MODIFICA TÚ</p>
    <p class="kit-txt">Sustituye <strong>[ASIGNATURA]</strong>, <strong>[NIVEL]</strong>, <strong>[TEMA]</strong> y <strong>[CRITERIOS]</strong> antes de copiar.</p>
  </div>
  <div class="kit-box" style="background:var(--kit-prompt-bg);border-color:var(--kit-prompt-borde)">
    <p class="kit-lbl" style="color:var(--kit-prompt-etiqueta)">COPIA Y PEGA EN LA IA</p>
    <p class="kit-txt" style="line-height:1.65">Actúa como docente de <strong>[ASIGNATURA]</strong> de <strong>[NIVEL]</strong>. Dame feedback en 4 puntos citando frases reales.</p>
  </div>
  <div class="kit-box" style="background:var(--kit-ejemplo-bg);border-color:var(--kit-ejemplo-borde)">
    <p class="kit-lbl" style="color:var(--kit-ejemplo-etiqueta)">EJEMPLO</p>
    <p class="kit-txt">Entrada real de 2.º ESO y salida anotada explicando por qué cada punto mejora el texto.</p>
  </div>
  <div class="kit-box" style="background:var(--kit-revisa-bg);border-color:var(--kit-revisa-borde)">
    <p class="kit-lbl" style="color:var(--kit-revisa-etiqueta)">REVISA ANTES</p>
    <p class="kit-txt">Sin datos personales del alumnado · Citas verificadas · La nota final la decides tú.</p>
  </div>
</div>`;

const cv = video.colores;
const z = video.zona_segura;
const pct = (x) => `${Math.round(x * 100)} %`;

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Muestras · aprendoprobando (v${video.version})</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&display=swap">
<style>
:root, .claro { ${raiz} }
.oscuro { ${raiz} ${oscuroBloque} }
* { box-sizing: border-box; }
body { margin: 0; background: #e9e4db; color: var(--foreground); font: 400 1rem/1.6 var(--fuente-texto); padding: 32px 16px; }
.hoja { max-width: 1140px; margin: 0 auto; display: flex; flex-direction: column; gap: 28px; }
.panel { background: var(--background); color: var(--foreground); border-radius: 16px; padding: clamp(20px, 4vw, 40px); display: flex; flex-direction: column; gap: 20px; border: 1px solid var(--border); }
h1, h2, h3 { font-family: var(--fuente-titulares); font-weight: 700; line-height: 1.15; letter-spacing: -0.02em; margin: 0; }
.rotulo { font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--ambar-texto); font-weight: 700; margin: 0; }
.tenue { color: var(--muted-foreground); margin: 0; }
.justificado { text-align: justify; hyphens: none; }
.logo-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
.logo-card { border-radius: var(--radius); padding: 26px; display: flex; flex-direction: column; align-items: center; gap: 12px; border: 1px solid var(--border); }
.logo-lockup { display: flex; align-items: center; gap: 12px; }
.wordmark { font-family: var(--fuente-titulares); font-size: 30px; font-weight: 700; letter-spacing: -0.02em; line-height: 1; }
.rejilla { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 14px; }
.color { display: flex; flex-direction: column; gap: 4px; }
.pastilla { height: 58px; border-radius: var(--radius); border: 1px solid var(--border); }
.nombre { font-size: 12.5px; font-weight: 600; margin: 0; }
.valor { font-size: 11.5px; color: var(--muted-foreground); margin: 0; }
.tabla { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; font-size: 13.5px; }
td, th { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--border); }
.par { display: inline-block; padding: 2px 10px; border-radius: 6px; font-weight: 700; border: 1px solid var(--border); }
.ok { color: #165e34; font-weight: 700; }
.oscuro .ok { color: #6ee7a0; }
.mal { color: #9b2c2c; font-weight: 700; }
.fila { display: flex; gap: 16px; flex-wrap: wrap; align-items: center; }
.boton { display: inline-flex; align-items: center; justify-content: center; padding: 12px 22px; border-radius: var(--radius); border: 1px solid transparent; font: 700 15px var(--fuente-texto); background: var(--primary); color: var(--primary-foreground); cursor: pointer; }
.boton.secundario { background: var(--secondary); color: var(--secondary-foreground); border-color: var(--border); }
.tarjeta { background: var(--card); color: var(--card-foreground); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--sombra); padding: 22px; max-width: 440px; display: flex; flex-direction: column; gap: 10px; }
.kit-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px; }
.kit-box { border: 2px solid; border-radius: var(--radius); padding: 16px; }
.kit-lbl { font-size: 12px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; margin: 0 0 8px; }
.kit-txt { font-size: 13.5px; margin: 0; text-align: justify; hyphens: none; }
.marco { position: relative; width: 100%; max-width: 320px; aspect-ratio: 9 / 16; border-radius: 18px; overflow: hidden; background: ${cv.fondo}; color: ${cv.tinta}; flex: none; }
.marco .zona { position: absolute; left: 0; right: 0; background: repeating-linear-gradient(45deg, rgba(255,255,255,.08) 0 8px, transparent 8px 16px); border: 0 dashed rgba(242,177,52,.85); }
.marco .arriba { top: 0; height: ${z.arriba * 100}%; border-bottom-width: 2px; }
.marco .abajo { bottom: 0; height: ${z.abajo * 100}%; border-top-width: 2px; }
.marco .pildora { position: absolute; left: 6%; top: calc(${z.arriba * 100}% + 10px); background: ${cv.velo}; border: 1px solid #2d3c54; padding: 5px 11px; border-radius: 999px; font-size: 12px; font-weight: 700; }
.marco .titulo { position: absolute; left: 6%; right: 6%; top: 30%; font-size: 30px; font-weight: 700; line-height: 1.15; margin: 0; }
</style>
</head>
<body>
<main class="hoja">
  <section class="panel claro">
    <p class="rotulo">Sistemas de diseño · tema · v${video.version}</p>
    <h1 style="font-size: clamp(2rem, 4.5vw, 3rem)">aprendoprobando</h1>
    <p class="tenue justificado">Tech aprendizaje del futuro con aire editorial limpio y cercano: papel cálido (#faf8f4), azul marino (#162a45), ámbar (#f2b134 / #945b00 AA), modo oscuro (#101622) y tipografía única <strong>Lexend</strong> (web, logo en peso 700, Canva, prompts legibles y vídeo).</p>
    <div class="logo-grid">
      <div class="logo-card" style="background:#faf8f4">${logoSvg("#162a45", "#f2b134", "#162a45", "#b06f00")}<span class="valor">Logo claro · hueco 0.13 em · Lexend 700</span></div>
      <div class="logo-card" style="background:#101622;border-color:#2d3c54">${logoSvg("#f5f4f0", "#f2b134", "#f5f4f0", "#f2b134")}<span class="valor" style="color:#aeb8c7">Logo oscuro · hueco 0.13 em · Lexend 700</span></div>
    </div>
    <p class="tenue justificado" style="margin-top:20px"><strong>Cuándo usar cada logo.</strong> Logo claro (marino y dorado #b06f00) sobre papel o blanco; logo oscuro (tinta y ámbar #f2b134) sobre #101622 o marino. Icono (libro blanco y chispa sobre marino): avatares, apps y redes. Favicon: la pestaña del navegador. Símbolo suelto: cuando el nombre ya aparece al lado. Espacio de seguridad: la altura de la «o» alrededor del logo. Tamaño mínimo: 120 px de ancho el logo completo y 24 px el icono. No se cambia el ámbar por otro tono ni se separa la chispa del libro.</p>
  </section>

  <section class="panel claro">
    <h2 class="rotulo">Colores · modo claro (Papel #faf8f4)</h2>
    <div class="rejilla">${clavesColor.map((n) => pastilla(n, claro[n])).join("")}</div>
    <div class="tabla"><table><tr><th>Par</th><th>Tokens</th><th>Contraste WCAG</th></tr>${renderTabla(paresClaro, claro)}</table></div>
  </section>

  <section class="panel oscuro">
    <h2 class="rotulo">Colores · modo oscuro (Noche #101622)</h2>
    <div class="rejilla">${clavesColor.map((n) => pastilla(n, oscuro[n])).join("")}</div>
    <div class="tabla"><table><tr><th>Par</th><th>Tokens</th><th>Contraste WCAG</th></tr>${renderTabla(paresOscuro, oscuro)}</table></div>
  </section>

  <section class="panel claro">
    <h2 class="rotulo">Tipografía única · Lexend</h2>
    ${["4xl", "3xl", "2xl", "xl", "lg", "base", "sm"].map((t) => `<p style="margin:2px 0;font-size:var(--texto-${t});font-weight:${["4xl","3xl","2xl"].includes(t)?700:400}"><span class="valor" style="display:inline-block;width:130px">texto-${t} · ${claro[`texto-${t}`]}</span>El futuro de aprender, probado</p>`).join("")}
  </section>

  <section class="panel claro">
    <h2 class="rotulo">Piezas y las 4 cajas del kit · modo claro</h2>
    <div class="fila">
      <button class="boton">Descargar el Kit (29 €)</button>
      <button class="boton secundario">Ver ejemplo gratuito</button>
      <span style="color:var(--ambar-texto);font-weight:700;font-size:14px">✦ Pago único · PDF + Canva</span>
    </div>
    <div class="tarjeta">
      <h3>La IA propone, tú decides</h3>
      <p class="tenue justificado">Todos los textos corridos van justificados sin guiones al final de línea. Los prompts usan Lexend con los campos entre corchetes en negrita para máxima legibilidad.</p>
    </div>
    ${cajasKit()}
  </section>

  <section class="panel oscuro">
    <h2 class="rotulo">Piezas y las 4 cajas del kit · modo oscuro</h2>
    <div class="fila">
      <button class="boton">Descargar el Kit (29 €)</button>
      <button class="boton secundario">Ver ejemplo gratuito</button>
      <span style="color:var(--ambar-texto);font-weight:700;font-size:14px">✦ Pago único · PDF + Canva</span>
    </div>
    ${cajasKit()}
  </section>

  <section class="panel claro">
    <h2 class="rotulo">Creatividades · fotograma 9:16 y zona segura</h2>
    <div class="fila" style="align-items:flex-start">
      <div class="marco">
        <div class="zona arriba"></div>
        <div class="zona abajo"></div>
        <span class="pildora"><span style="color:${cv.acento}">✦</span> aprendoprobando</span>
        <p class="titulo">La IA dijo que era perfecto. <span style="color:${cv.acento}">No lo era.</span></p>
      </div>
      <div style="flex:1;min-width:260px">
        <p class="tenue justificado">Zona segura: ${pct(z.arriba)} arriba, ${pct(z.abajo)} abajo y ${pct(z.lados)} a los lados. Tipografía <strong>${video.fuentes.principal}</strong>, fondo <code>${cv.fondo}</code> y acento <code>${cv.acento}</code>.</p>
      </div>
    </div>
  </section>
</main>
</body>
</html>
`;

writeFileSync("docs/muestras/aprendoprobando.html", html);
console.log("docs/muestras/aprendoprobando.html");
