// Genera un CSS por tema a partir de los tokens DTCG, sin dependencias.
// Uso: node scripts/construir.mjs  →  build/<tema>.css
// Nombres: los colores salen con el nombre de shadcn (--primary, --card…), para que
// cualquier proyecto con shadcn los use sin cambiar nada. El resto, con su ruta:
// --espacio-4, --texto-lg, --fuente-titulares, --radius.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const leer = (carpeta) =>
  readdirSync(carpeta)
    .filter((f) => f.endsWith(".tokens.json"))
    .map((f) => JSON.parse(readFileSync(join(carpeta, f), "utf8")));

function aplanar(arbol, ruta = [], tipo, salida = new Map()) {
  const tipoAqui = arbol.$type ?? tipo;
  if ("$value" in arbol) {
    salida.set(ruta.join("."), { valor: arbol.$value, tipo: tipoAqui });
    return salida;
  }
  for (const [clave, hijo] of Object.entries(arbol)) {
    if (!clave.startsWith("$")) aplanar(hijo, [...ruta, clave], tipoAqui, salida);
  }
  return salida;
}

function aCss(valor, tipo, tokens) {
  if (typeof valor === "string" && /^\{.+\}$/.test(valor)) {
    const ref = tokens.get(valor.slice(1, -1));
    if (!ref) throw new Error(`Referencia sin destino: ${valor}`);
    return aCss(ref.valor, ref.tipo, tokens);
  }
  if (tipo === "color") {
    if (valor.colorSpace === "srgb" && valor.alpha !== undefined && valor.alpha !== 1) {
      const [r, g, b] = valor.components.map((x) => Math.round(x * 255));
      return `rgb(${r} ${g} ${b} / ${valor.alpha})`;
    }
    if (valor.colorSpace === "srgb" && valor.hex) return valor.hex;
    if (valor.colorSpace !== "oklch") throw new Error("Solo se admite oklch o srgb con hex");
    const [l, c, h] = valor.components;
    const alfa = valor.alpha !== undefined && valor.alpha !== 1 ? ` / ${Math.round(valor.alpha * 100)}%` : "";
    return `oklch(${l} ${c} ${h}${alfa})`;
  }
  if (tipo === "dimension") return `${valor.value}${valor.unit}`;
  if (tipo === "shadow") {
    return [valor].flat().map((s) =>
      [s.offsetX, s.offsetY, s.blur, s.spread].map((d) => aCss(d, "dimension", tokens)).join(" ") + " " + aCss(s.color, "color", tokens),
    ).join(", ");
  }
  if (tipo === "fontFamily") {
    return [valor].flat().map((f) => (/\s/.test(f) ? `"${f}"` : f)).join(", ");
  }
  return String(valor);
}

const nombreCss = (ruta) =>
  `--${ruta.startsWith("color.") ? ruta.slice(6) : ruta.replaceAll(".", "-")}`;

function bloque(selector, tokens, todos) {
  const lineas = [...tokens].map(([ruta, t]) => `  ${nombreCss(ruta)}: ${aCss(t.valor, t.tipo, todos)};`);
  return `${selector} {\n${lineas.join("\n")}\n}`;
}

const base = new Map(leer("tokens/base").flatMap((t) => [...aplanar(t)]));
mkdirSync("build", { recursive: true });

for (const tema of readdirSync("tokens/temas")) {
  const carpeta = join("tokens/temas", tema);
  const ficheros = readdirSync(carpeta);
  const comun = new Map(
    ficheros
      .filter((f) => !["claro.tokens.json", "oscuro.tokens.json"].includes(f) && f.endsWith(".tokens.json"))
      .flatMap((f) => [...aplanar(JSON.parse(readFileSync(join(carpeta, f), "utf8")))]),
  );
  const claro = aplanar(JSON.parse(readFileSync(join(carpeta, "claro.tokens.json"), "utf8")));
  // Un tema sin oscuro.tokens.json es solo de modo claro (por ejemplo, descubre-y-listo).
  const conOscuro = ficheros.includes("oscuro.tokens.json");
  const oscuro = conOscuro ? aplanar(JSON.parse(readFileSync(join(carpeta, "oscuro.tokens.json"), "utf8"))) : new Map();
  const todos = new Map([...base, ...comun, ...claro]);
  // En oscuro, las referencias apuntan a los valores oscuros.
  const todosOscuro = new Map([...todos, ...oscuro]);

  const faltan = [...claro.keys()].filter((k) => !oscuro.has(k));
  if (conOscuro && faltan.length) throw new Error(`${tema}: sin modo oscuro para ${faltan.join(", ")}`);

  const css = [
    `/* Tema ${tema}. Generado por scripts/construir.mjs desde tokens/: no editar a mano. */`,
    bloque(":root", new Map([...base, ...comun, ...claro]), todos),
    ...(conOscuro
      ? [
          `@media (prefers-color-scheme: dark) {\n${bloque(":root:not([data-theme=\"light\"])", oscuro, todosOscuro).replace(/^/gm, "  ")}\n}`,
          bloque(':root[data-theme="dark"]', oscuro, todosOscuro),
        ]
      : []),
    "",
  ].join("\n\n");
  writeFileSync(join("build", `${tema}.css`), css);
  console.log(`build/${tema}.css: ${claro.size} colores, ${base.size + comun.size} tokens comunes${conOscuro ? "" : " (solo claro)"}`);

  // Creatividades: si el tema tiene video.tokens.json, sale también build/<tema>-video.json,
  // con los valores ya resueltos, para las fábricas de imágenes y vídeos (Python, sin CSS).
  if (ficheros.includes("video.tokens.json")) {
    const video = aplanar(JSON.parse(readFileSync(join(carpeta, "video.tokens.json"), "utf8")));
    const valor = (ruta) => {
      const t = todos.get(ruta);
      return t.tipo === "number" ? t.valor : aCss(t.valor, t.tipo, todos);
    };
    const v = (r) => valor(`video.${r}`);
    const formato = (n) => ({ ancho: video.get(`video.formato.${n}.ancho`).valor.value, alto: video.get(`video.formato.${n}.alto`).valor.value });
    const guion = ficheros.includes("guion.json") ? JSON.parse(readFileSync(join(carpeta, "guion.json"), "utf8")) : undefined;
    const salida = {
      $description: `Estilo de creatividades del tema ${tema}. Generado por scripts/construir.mjs desde tokens/: no editar a mano.`,
      tema,
      version: JSON.parse(readFileSync("package.json", "utf8")).version,
      estilo: { display: v("fuente.principal"), texto: v("fuente.principal"), acento: v("color.acento") },
      ...(video.has("video.fuente.redondeada") ? { alternativas: {
        redondeada: { display: v("fuente.redondeada"), texto: v("fuente.redondeada") },
        "redondeada-2": { display: v("fuente.redondeada-2"), texto: v("fuente.redondeada-2") },
      } } : {}),
      fuentes: Object.fromEntries([...video].filter(([r]) => r.startsWith("video.fuente.")).map(([r]) => [r.slice(13), valor(r)])),
      colores: Object.fromEntries([...video].filter(([r]) => r.startsWith("video.color.")).map(([r]) => [r.slice(12), valor(r)])),
      web: Object.fromEntries([...claro].map(([r]) => [r.slice(6), valor(r)])),
      zona_segura: { arriba: v("zona-segura.arriba"), abajo: v("zona-segura.abajo"), lados: v("zona-segura.lados") },
      formatos: { "9:16": formato("vertical"), "1:1": formato("cuadrado"), "4:5": formato("retrato") },
      ...(guion ? { guion } : {}),
    };
    writeFileSync(join("build", `${tema}-video.json`), JSON.stringify(salida, null, 2) + "\n");
    console.log(`build/${tema}-video.json: estilo de creatividades`);
  }
}
