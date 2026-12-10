# Sistemas de diseño

Colores, tipografías y medidas de los proyectos personales de Jorge, en formato [DTCG](https://www.designtokens.org/) (versión estable 2025.10).

- `tokens/base/`: lo común a todos los proyectos (espaciado, escala de letra, radio).
- `tokens/temas/<proyecto>/`: colores en modo claro y oscuro, y fuentes.
- `build/<proyecto>.css`: lo que usa cada web. Se genera con `node scripts/construir.mjs`.

Los colores usan los nombres de [shadcn/ui](https://ui.shadcn.com/) (`--primary`, `--card`…), así que en un proyecto con shadcn basta con importar el CSS del tema:

```css
@import "sistemas-diseno/build/vida-de-jorge.css";
```

Instalación desde GitHub, con una versión fija:

```bash
pnpm add github:jorgegonzalezdelarco/sistemas-diseno#v0.6.1
```

Temas: `vida-de-jorge`, `finanzas`, `descubre-y-listo` (solo claro, con `video.tokens.json`) y `aprendoprobando` (marca paraguas de educación y aprendizaje: modo claro Papel `#faf8f4` y oscuro `#101622`, azul marino `#162a45`, ámbar `#f2b134`, tipografía única Lexend, las 4 cajas funcionales del kit y `video.tokens.json`; muestra en `docs/muestras/aprendoprobando.html`). Propuestas para elegir: `docs/propuestas/` (diez direcciones) y `docs/derivados/` (tres mezclas por proyecto), que se generan con `npm run propuestas` y `npm run derivados`. Monetización con IA tiene un tema por marca.
