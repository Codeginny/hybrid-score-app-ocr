// Portada 808×632 y banner de la ficha: pantallas limpias de la app dentro de celulares Android.
// Uso, con la app corriendo en :8105: node scripts/portada.mjs <carpeta-salida>
import { chromium } from '@playwright/test';
import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.argv[2] ?? '../docs/portada';
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();

const pantalla = async (ruta, nombre) => {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await p.goto('http://localhost:8105' + ruta);
  await p.waitForLoadState('networkidle');
  await p.waitForTimeout(2500);
  const file = join(OUT, `${nombre}.png`);
  await p.screenshot({ path: file });
  await p.close();
  return readFileSync(file).toString('base64');
};

const hoy = await pantalla('/hoy', 'pantalla-hoy');
const carrera = await pantalla('/carrera', 'pantalla-carrera');
const equipo = await pantalla('/equipo', 'pantalla-equipo');
const logo = readFileSync('assets/images/icon.png').toString('base64');

const celular = (b64, w, extra = '') => `<div class="cel" style="width:${w}px;${extra}"><div class="pant"><div class="estado"><span>9:41</span><i></i><span>▮▮▮ 86 %</span></div><img src="data:image/png;base64,${b64}"/></div></div>`;
const css = `
  body{margin:0;height:100vh;font-family:Inter,sans-serif;background:#0B0B0C;overflow:hidden;position:relative}
  .fondo{position:absolute;inset:0;background:radial-gradient(500px 380px at 50% 70%,rgba(239,30,34,.55),transparent 70%),radial-gradient(300px 300px at 0% 0%,rgba(239,30,34,.25),transparent 70%),#0B0B0C}
  .rayas{position:absolute;inset:-50%;background:repeating-linear-gradient(-28deg,transparent 0 46px,rgba(255,255,255,.035) 46px 48px)}
  .cel{position:absolute;background:#111;border-radius:42px;padding:10px;box-shadow:0 40px 90px rgba(0,0,0,.7),0 0 0 2px #2c2d33,inset 0 0 0 2px #000}
  .pant{border-radius:32px;overflow:hidden;background:#0B0B0C}
  .cel img{width:100%;display:block}
  .estado{height:30px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;color:#f4f4f6;font:600 11px Inter}
  .estado i{width:11px;height:11px;border-radius:50%;background:#000;box-shadow:0 0 0 2px #26272d}
  .marca{position:absolute;display:flex;align-items:center;gap:12px;color:#fff}
  .marca img{width:52px;height:52px;border-radius:14px}
  .marca b{font:800 italic 40px 'Barlow Condensed';letter-spacing:.5px}
  .marca b span{color:#EF1E22}
  .marca small{display:block;font:600 12px Inter;letter-spacing:3px;color:#c9c9d1}
  .pill{position:absolute;padding:8px 16px;border-radius:999px;background:#EF1E22;color:#fff;font:800 italic 18px 'Barlow Condensed';letter-spacing:1px}`;
const fuentes = `<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@1,800&family=Inter:wght@600&display=swap" rel="stylesheet">`;

const render = async (html, w, h, file) => {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await p.setContent(`<!doctype html><html><head>${fuentes}<style>${css}</style></head><body>${html}</body></html>`);
  await p.waitForTimeout(1200);
  await p.screenshot({ path: join(OUT, file), type: 'jpeg', quality: 92 });
  await p.close();
};

await render(`<div class="fondo"></div><div class="rayas"></div>
  <div class="marca" style="left:34px;top:30px"><img src="data:image/png;base64,${logo}"/><div><b>HYBRID<span>-SCORE</span></b><small>PARA ATUK OCR RUNNING</small></div></div>
  <div class="pill" style="right:34px;top:42px">APP ANDROID</div>
  ${celular(carrera, 230, 'left:60px;top:190px;transform:rotate(-8deg);opacity:.9')}
  ${celular(equipo, 230, 'right:60px;top:190px;transform:rotate(8deg);opacity:.9')}
  ${celular(hoy, 270, 'left:269px;top:130px')}`, 808, 632, 'caso.jpg');

await render(`<div class="fondo"></div><div class="rayas"></div>
  <div class="marca" style="left:50px;top:50%;transform:translateY(-50%)"><img src="data:image/png;base64,${logo}"/><div><b>HYBRID<span>-SCORE</span></b><small>FATIGA ACUMULADA PARA ATLETAS HÍBRIDOS</small></div></div>
  ${celular(carrera, 240, 'left:560px;top:70px;transform:rotate(-6deg)')}
  ${celular(hoy, 260, 'left:800px;top:40px')}
  ${celular(equipo, 240, 'left:1060px;top:70px;transform:rotate(6deg)')}`, 1400, 620, 'banner.jpg');

await browser.close();
console.log('ok');
