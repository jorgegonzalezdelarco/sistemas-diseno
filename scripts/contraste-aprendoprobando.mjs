// Revisión WCAG AA de aprendoprobando (claro y oscuro). Uso: node scripts/contraste-aprendoprobando.mjs
import fs from 'node:fs';
const dir = new URL('../tokens/temas/aprendoprobando/', import.meta.url);
const cargar = (f) => JSON.parse(fs.readFileSync(new URL(f, dir)).toString()).color;
const lum = (h) => { const c = [1,3,5].map(i => parseInt(h.slice(i,i+2),16)/255).map(v => v<=0.03928? v/12.92 : ((v+0.055)/1.055)**2.4); return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]; };
const cr = (a,b) => { const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p); return (x+0.05)/(y+0.05); };
let fallos = 0;
for (const modo of ['claro','oscuro']) {
  const t = cargar(`${modo}.tokens.json`);
  const v = (n) => { let x = t[n].$value; while (typeof x==='string') x = t[x.slice(7,-1)].$value; return x.hex; };
  const T=(a,b,min,n)=>[a,b,min,n];
  const pares = [
    ['foreground','background',4.5,'texto / fondo'],['foreground','card',4.5,'texto / tarjeta'],
    ['muted-foreground','background',4.5,'atenuado / fondo'],['muted-foreground','muted',4.5,'atenuado / gris'],
    ['secondary-foreground','secondary',4.5,'secundario'],['primary-foreground','primary',4.5,'botón primario'],
    ['primary-foreground','primary-fuerte',4.5,'botón primario hover'],
    ['accent-foreground','accent',4.5,'texto acento / acento'],['accent-foreground','background',4.5,'ámbar texto / fondo'],
    ['aviso','background',4.5,'aviso / fondo'],['destructive-foreground','destructive',4.5,'destructivo'],
    ['destructive','background',4.5,'destructivo como texto / fondo'],
    ...(modo==='oscuro'?[['ambar','background',3,'ámbar gráfico / fondo (chispa, iconos)']]:[]),['ring','background',3,'anillo de foco / fondo'],
    ['ambar-logo','background',3,'logo «probando» (texto grande) / fondo'],
    ['input','background',3,'borde de campo / fondo'],['input','card',3,'borde de campo / tarjeta'],
    ['border','background',1,'borde decorativo / fondo (informativo)'],
    ['ambar','marino',3,'ámbar gráfico / marino (chispa en cabeceras)'],
  ];
  for (const k of ['modifica','prompt','ejemplo','revisa']) {
    pares.push([`kit-${k}-etiqueta`,`kit-${k}-bg`,4.5,`kit ${k}: etiqueta / caja`],[`foreground`,`kit-${k}-bg`,4.5,`kit ${k}: texto / caja`],[`kit-${k}-borde`,`kit-${k}-bg`,3,`kit ${k}: borde / caja`],[`kit-${k}-borde`,'background',3,`kit ${k}: borde / fondo`]);
  }
  console.log(`\n## ${modo}`);
  for (const [a,b,min,n] of pares) { if(!t[a]||!t[b]) {console.log('falta',a,b);continue;} const c=cr(v(a),v(b)); const ok=c>=min; if(!ok&&min>1) fallos++; console.log(`${ok?'OK ':'FALLA'} ${c.toFixed(2).padStart(5)} (mín ${min}) ${n}  ${v(a)} / ${v(b)}`); }
}
console.log(`\nFallos: ${fallos}`); process.exit(fallos?1:0);
