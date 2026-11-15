// Muestra del tema descubre-y-listo (solo modo claro): colores con su contraste, tipografías de web
// y de vídeo, botón, tarjeta, formatos de Meta y un fotograma 9:16 con la zona segura de Reels.
// Lee build/descubre-y-listo.css y build/descubre-y-listo-video.json (antes: node scripts/construir.mjs).
// Uso: node scripts/muestra-descubre-y-listo.mjs  →  docs/muestras/descubre-y-listo.html
import { readFileSync, writeFileSync } from "node:fs";

const css = readFileSync("build/descubre-y-listo.css", "utf8");
const video = JSON.parse(readFileSync("build/descubre-y-listo-video.json", "utf8"));
const raiz = css.split(":root {")[1].split("}")[0];
const v = Object.fromEntries([...raiz.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

// Contraste WCAG 2 entre dos colores hex.
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contraste = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const pares = [
  ["Texto sobre fondo", "foreground", "background"],
  ["Texto tenue sobre fondo", "muted-foreground", "background"],
  ["Texto tenue sobre tarjeta", "muted-foreground", "card"],
  ["Botón principal", "primary-foreground", "primary"],
  ["Botón al pasar el ratón", "primary-foreground", "primary-fuerte"],
  ["Etiqueta", "secondary-foreground", "secondary"],
  ["Enlace sobre fondo", "primary-fuerte", "background"],
  ["Acento salvia", "accent-foreground", "accent"],
];
const filasContraste = pares.map(([nombre, t, f]) => {
  const r = contraste(v[t], v[f]);
  return `<tr><td>${nombre}</td><td><span class="par" style="color:var(--${t});background:var(--${f})">Aa</span> <code>--${t}</code> / <code>--${f}</code></td><td class="${r >= 4.5 ? "ok" : "mal"}">${r.toFixed(2).replace(".", ",")}:1 ${r >= 4.5 ? "AA" : "menos de AA"}</td></tr>`;
}).join("\n");
const cv = video.colores;
const filasVideo = [["Texto crema sobre fondo de vídeo", cv.tinta, cv.fondo], ["Acento sobre fondo de vídeo", cv.acento, cv.fondo], ["Texto de la píldora crema", cv["tinta-pastilla"], cv.tinta]].map(([n, a, b]) => {
  const r = contraste(a, b);
  return `<tr><td>${n}</td><td><span class="par" style="color:${a};background:${b}">Aa</span> <code>${a}</code> / <code>${b}</code></td><td class="${r >= 4.5 ? "ok" : "mal"}">${r.toFixed(2).replace(".", ",")}:1 ${r >= 4.5 ? "AA" : "menos de AA"}</td></tr>`;
}).join("\n");

const coloresWeb = Object.keys(video.web);
const pastilla = (nombre, valor) => `<div class="color"><div class="pastilla" style="background:${valor}"></div><p class="nombre">${nombre}</p><p class="valor">${valor}</p></div>`;
const z = video.zona_segura;
const pct = (x) => `${Math.round(x * 100)} %`;
const g = video.guion;

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Muestras · descubre-y-listo</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Inter:wght@400;600;700&family=Fira+Sans:ital,wght@0,600;0,800;0,900;1,800&family=Nunito:wght@700;900&family=Outfit:wght@700;900&display=swap">
<style>
:root {${raiz}}
* { box-sizing: border-box; }
body { margin: 0; background: #ece4d8; color: var(--foreground); font: 400 1.0625rem/1.6 var(--fuente-texto); padding: 32px 16px; }
.hoja { max-width: 1100px; margin: 0 auto; display: flex; flex-direction: column; gap: 28px; }
.panel { background: var(--background); border-radius: 16px; padding: clamp(20px, 4vw, 40px); display: flex; flex-direction: column; gap: 20px; }
h1, h2, h3 { font-family: var(--fuente-titulares); font-weight: 600; line-height: 1.12; letter-spacing: -.01em; margin: 0; }
.rotulo { font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: var(--muted-foreground); font-weight: 600; margin: 0; }
.tenue { color: var(--muted-foreground); margin: 0; }
.rejilla { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 14px; }
.color { display: flex; flex-direction: column; gap: 4px; }
.pastilla { height: 60px; border-radius: var(--radius); border: 1px solid var(--border); }
.nombre { font-size: 13px; font-weight: 600; margin: 0; }
.valor { font-size: 11px; color: var(--muted-foreground); margin: 0; font-family: ui-monospace, monospace; }
.tabla { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; font-size: 14px; }
td, th { text-align: left; padding: 8px 10px; border-bottom: 1px solid var(--border); vertical-align: top; }
.par { display: inline-block; padding: 2px 10px; border-radius: 6px; font-weight: 700; border: 1px solid var(--border); }
.ok { color: var(--accent); font-weight: 600; white-space: nowrap; }
.mal { color: #a12a1a; font-weight: 600; white-space: nowrap; }
code { font-size: 12px; }
.tipos { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; }
.tipo p { margin: 0; }
.fila { display: flex; gap: 20px; flex-wrap: wrap; align-items: flex-start; }
/* Piezas copiadas de descubreylisto/web/public_html/assets/estilo.css */
.boton { display: inline-flex; justify-content: center; align-items: center; gap: .5rem; padding: 1rem 1.4rem; border: 0; border-radius: .6rem; background: var(--primary); color: var(--primary-foreground); font: 700 1.1rem var(--fuente-texto); cursor: pointer; }
.boton:hover, .boton.encima { background: var(--primary-fuerte); }
.boton.secundario { background: transparent; color: var(--primary-fuerte); border: 2px solid var(--primary); }
.etiqueta { display: inline-block; background: var(--secondary); color: var(--secondary-foreground); font-weight: 600; font-size: var(--texto-xs); letter-spacing: .05em; text-transform: uppercase; padding: .4rem .8rem; border-radius: 999px; }
.tarjeta { background: var(--card); color: var(--card-foreground); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--sombra); padding: var(--espacio-6); max-width: 340px; }
.tarjeta h3 { margin: .8rem 0 .3rem; font-size: var(--texto-lg); }
.tarjeta p { margin: 0; color: var(--muted-foreground); }
.insignia { display: inline-flex; align-items: center; justify-content: center; width: 3.25rem; height: 3.25rem; border-radius: var(--radius); background: var(--secondary); color: var(--primary); font-size: 1.6rem; }
/* Fotograma 9:16 a escala 1/3 (1080 × 1920 → 360 × 640) */
.marco { position: relative; width: 100%; max-width: 360px; aspect-ratio: 9 / 16; border-radius: 18px; overflow: hidden; flex: none;
  background: radial-gradient(circle at 60% 55%, rgba(255,190,110,.55), transparent 38%), linear-gradient(160deg, #3a2618, ${cv.fondo} 70%); }
.marco .zona-fuera { position: absolute; left: 0; right: 0; background: repeating-linear-gradient(45deg, rgba(255,255,255,.10) 0 8px, transparent 8px 16px); border: 0 dashed rgba(255,210,122,.9); }
.marco .arriba { top: 0; height: ${z.arriba * 100}%; border-bottom-width: 2px; }
.marco .abajo { bottom: 0; height: ${z.abajo * 100}%; border-top-width: 2px; }
.marco .lado { position: absolute; top: ${z.arriba * 100}%; bottom: ${z.abajo * 100}%; width: ${z.lados * 100}%; background: rgba(255,255,255,.08); }
.marco .izq { left: 0; } .marco .der { right: 0; }
.marco .aviso { position: absolute; left: 10px; font: 600 10px/1.2 var(--fuente-texto); color: ${cv.acento}; letter-spacing: .06em; text-transform: uppercase; }
.marco .pildora { position: absolute; left: ${z.lados * 100}%; top: calc(${z.arriba * 100}% + 8px); font: 600 12px/1 var(--video-fuente-marca); color: ${cv.tinta}; background: ${cv.velo}; padding: 6px 10px; border-radius: 999px; }
.marco .titulo { position: absolute; left: ${z.lados * 100}%; right: ${z.lados * 100}%; top: 30%; font: 800 38px/1.02 var(--video-fuente-principal); color: ${cv.tinta}; letter-spacing: -.015em; text-shadow: 0 2px 12px rgba(0,0,0,.45); margin: 0; }
.marco .titulo .ac { color: ${cv.acento}; font-style: italic; }
.marco .chip { position: absolute; left: ${z.lados * 100}%; top: 52%; display: inline-flex; align-items: center; gap: 10px; background: rgba(251,246,239,.94); color: ${cv["tinta-pastilla"]}; padding: 8px 14px; border-radius: 12px; font: 900 22px/1 var(--video-fuente-principal); }
.marco .chip small { font: 600 11px/1.15 var(--video-fuente-principal); }
.formatos { display: flex; gap: 20px; align-items: flex-end; flex-wrap: wrap; }
.formato { border: 2px solid var(--primary); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 700; color: var(--primary-fuerte); background: var(--card); text-align: center; font-size: 13px; line-height: 1.3; }
ol.guion { margin: 0; padding-left: 1.2em; display: flex; flex-direction: column; gap: 10px; }
ol.guion b { font-family: var(--fuente-titulares); }
ul.reglas { margin: 0; padding-left: 1.2em; display: flex; flex-direction: column; gap: 6px; font-size: 15px; }
</style>
</head>
<body>
<main class="hoja">
  <section class="panel">
    <p class="rotulo">Sistemas de diseño · tema · v${video.version}</p>
    <h1 style="font-size: clamp(2.1rem, 5.4vw, var(--texto-4xl))">descubre-y-listo</h1>
    <p class="tenue">Cálido y artesanal: crema, terracota y verde salvia. Web con Fraunces e Inter; creatividades con Fira Sans y acento ${cv.acento}. Solo modo claro. Generado desde los tokens del repo sistemas-diseno.</p>
  </section>

  <section class="panel">
    <h2 class="rotulo">Colores de la web</h2>
    <div class="rejilla">${coloresWeb.map((n) => pastilla(n, video.web[n])).join("")}</div>
    <div class="tabla"><table><tr><th>Par</th><th>Colores</th><th>Contraste</th></tr>
${filasContraste}
    </table></div>
  </section>

  <section class="panel">
    <h2 class="rotulo">Colores de vídeo</h2>
    <div class="rejilla">${Object.entries(cv).map(([n, x]) => pastilla(n, x)).join("")}</div>
    <div class="tabla"><table><tr><th>Par</th><th>Colores</th><th>Contraste</th></tr>
${filasVideo}
    </table></div>
  </section>

  <section class="panel">
    <h2 class="rotulo">Tipografías</h2>
    <div class="tipos">
      <div class="tipo"><p class="rotulo">Web · titulares</p><p style="font: 600 40px/1.1 var(--fuente-titulares)">Fraunces</p><p class="valor">${v["fuente-titulares"]}</p></div>
      <div class="tipo"><p class="rotulo">Web · texto</p><p style="font: 400 30px/1.2 var(--fuente-texto)">Inter</p><p class="valor">${v["fuente-texto"]}</p></div>
      <div class="tipo"><p class="rotulo">Vídeo · principal</p><p style="font: 800 34px/1.1 var(--video-fuente-principal)">Fira Sans <span style="color: var(--video-color-cobre)">Guía gratis</span></p><p class="valor">${video.fuentes.principal}</p></div>
      <div class="tipo"><p class="rotulo">Vídeo · alternativa redondeada</p><p style="font: 900 30px/1.1 var(--video-fuente-redondeada)">Nunito</p><p style="font: 900 30px/1.1 var(--video-fuente-redondeada-2)">Outfit</p><p class="valor">${video.fuentes.redondeada} · ${video.fuentes["redondeada-2"]}</p></div>
    </div>
    <div>${["4xl", "3xl", "2xl", "xl", "lg", "base", "sm"].map((t) => `<p style="margin: 4px 0; font-family: var(--fuente-titulares); font-size: var(--texto-${t})"><span class="valor" style="display: inline-block; width: 130px">texto-${t} · ${v[`texto-${t}`]}</span>Velas hechas por ti</p>`).join("")}</div>
  </section>

  <section class="panel">
    <h2 class="rotulo">Piezas de la web</h2>
    <div class="fila">
      <button class="boton">Quiero la guía gratis</button>
      <button class="boton encima">Al pasar el ratón</button>
      <button class="boton secundario">Ver los modelos</button>
      <span class="etiqueta">Guía gratis</span>
    </div>
    <div class="fila">
      <div class="tarjeta"><span class="insignia">✦</span><h3>Cinco modelos paso a paso</h3><p>Con tarros que ya tienes en casa y materiales sencillos.</p></div>
      <div class="tarjeta"><span class="insignia" style="background: #e6eee6; color: var(--accent)">✓</span><h3>Si algo sale mal</h3><p>Una tabla con cada problema y su solución.</p></div>
    </div>
  </section>

  <section class="panel">
    <h2 class="rotulo">Creatividades · fotograma 9:16 y zona segura</h2>
    <div class="fila">
      <div class="marco" role="img" aria-label="Fotograma 9:16 de ejemplo con la zona segura marcada">
        <div class="zona-fuera arriba"></div><div class="zona-fuera abajo"></div><div class="lado izq"></div><div class="lado der"></div>
        <span class="aviso" style="top: 8px">Fuera: ${pct(z.arriba)} arriba</span>
        <span class="aviso" style="bottom: 8px">Fuera: ${pct(z.abajo)} abajo (textos y botones de la app)</span>
        <span class="pildora">Descubre y Listo</span>
        <p class="titulo">¿Nunca has hecho <span class="ac">una vela?</span></p>
        <span class="chip">5 modelos <small>fáciles<br>paso a paso</small></span>
      </div>
      <div style="flex: 1; min-width: 260px; display: flex; flex-direction: column; gap: 14px">
        <p class="tenue">Escala 1/3 de un fotograma de 1080 × 1920. Lo rayado es lo que tapan Reels, Stories y TikTok: ${pct(z.arriba)} arriba, ${pct(z.abajo)} abajo y ${pct(z.lados)} a cada lado. Ningún texto importante fuera de la zona limpia.</p>
        <p class="rotulo">Formatos</p>
        <div class="formatos">${Object.entries(video.formatos).map(([n, f]) => `<div class="formato" style="width: ${f.ancho / 12}px; height: ${f.alto / 12}px">${n}<br>${f.ancho} × ${f.alto}</div>`).join("")}</div>
        <p class="tenue" style="font-size: 14px">9:16 para Reels y Stories; 1:1 y 4:5 para el feed.</p>
      </div>
    </div>
  </section>

  <section class="panel">
    <h2 class="rotulo">Plantilla de guion · ${g.duracion}</h2>
    <ol class="guion">${g.planos.map((p) => `<li><b>${p.parte}.</b> ${p.que} <span class="tenue">Ejemplo: «${p.ejemplo.replace(/^«|»$/g, "")}»</span></li>`).join("")}</ol>
    <p class="rotulo">Reglas</p>
    <ul class="reglas">${g.reglas.map((r) => `<li>${r}</li>`).join("")}</ul>
    <p class="tenue" style="font-size: 14px">${g.imagenes_y_carruseles} ${g.referencia}</p>
  </section>
</main>
</body>
</html>
`;
writeFileSync("docs/muestras/descubre-y-listo.html", html);
console.log("docs/muestras/descubre-y-listo.html");
