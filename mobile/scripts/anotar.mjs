// Capturas anotadas del caso: la pantalla real del celular con etiquetas numeradas a la derecha,
// sobre fondo oscuro y con los colores de la app (negro + rojo ATUK).
// Uso, con `npx expo start --web --port 8105` corriendo: node scripts/anotar.mjs <carpeta-salida> [nombre]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://localhost:8105';
const OUT = process.argv[2] ?? '../docs/capturas';
const SOLO = process.argv[3];
mkdirSync(OUT, { recursive: true });

const CELULAR = { width: 390, height: 1900 };
const t = (texto, extra = {}) => ({ t: texto, ...extra });

const CAPTURAS = [
  { nombre: 'm01-bienvenida', ruta: '/bienvenida', viewport: { width: 390, height: 844 }, clip: { x: 0, y: 0, width: 390, height: 844 },
    notas: [t('PARA ATUK OCR RUNNING', { label: 'La marca de ATUK desde la primera pantalla: es su app para la comunidad' }), t('Fuerza, WODs y carrera', { label: 'Qué hace, en una línea y en el idioma del atleta' }), t('Saltar', { label: 'Tres pasos cortos, y quien ya sabe puede saltarlos' })] },
  { nombre: 'm02-hoy', ruta: '/hoy', zona: [t('lunes, 30 de noviembre'), t('Esta semana subiste')], margen: 14,
    notas: [t('13', { exacto: true, label: 'La cuenta regresiva a la carrera, siempre a la vista' }), t('¿Cómo amaneciste?', { label: 'El check-in matinal está a un toque y afina la recomendación' }), t('64', { exacto: true, en: 'centro', label: 'Un solo número de 0 a 100 para decidir en dos segundos' }), t('Precaución · ACWR', { label: 'La zona con color y con nombre: no depende solo del color' })] },
  { nombre: 'm03-recomendacion', ruta: '/hoy', zona: [t('Recomendación de hoy'), t('Registrar la sesión de hoy')], margen: 12,
    notas: [t('Bajá la intensidad un 20 %', { label: 'La métrica técnica traducida a una acción concreta' }), t('Probá con', { label: 'Y cómo aplicarla: menos minutos o menos kilos' }), t('Registrar la sesión de hoy', { label: 'Un toque abre el registro con el recorte ya aplicado' })] },
  { nombre: 'm04-checkin', ruta: '/checkin', zona: [t('Pulso en reposo al despertar'), t('Guardar check-in')], margen: 12,
    notas: [t('Tu pulso de siempre es', { label: 'El dato objetivo del día: el pulso en reposo contra el de siempre' }), t('Disposición de hoy', { label: 'Sueño, sensaciones y pulso en un número' }), t('Amaneciste', { label: 'Y qué cambia en la recomendación, dicho en claro' })] },
  { nombre: 'm05-registrar', ruta: '/entrenar', zona: [t('Ejercicios · series × reps × kg'), t('Guardar sesión')], margen: 12,
    notas: [t('Tonelaje:', { label: 'Los kilos se suman solos a partir de cada ejercicio' }), t('Esta sesión suma', { label: 'La carga se calcula mientras escribís, antes de guardar' }), t('tu ACWR quedaría', { label: 'Y te muestra cómo quedaría tu semana si la guardás' })] },
  { nombre: 'm06-registrar-error', ruta: '/entrenar', accion: async (p) => { await p.getByLabel('Frecuencia cardíaca promedio').fill('40'); },
    zona: [t('Minutos', { exacto: true }), t('El pulso tiene que estar')], margen: 14,
    notas: [t('El pulso tiene que estar', { label: 'El error dice qué revisar y entre qué valores, con los datos de la atleta' }), t('Pulso promedio', { label: 'El campo se marca en rojo: el dato malo no entra al cálculo' })] },
  { nombre: 'm07-historial', ruta: '/historial', zona: [t('Todas', { exacto: true }), t('SEMANA DEL 23 NOV')], margen: 12, extraAbajo: 230,
    notas: [t('Todas', { exacto: true, label: 'Filtros por tipo de sesión' }), t('ACWR', { label: 'Cada semana con su total y su zona' }), t('Fondo con obstáculos', { label: 'Cada sesión con su carga a la derecha; un toque abre el detalle' })] },
  { nombre: 'm08-carrera', ruta: '/carrera', zona: [t('¿Cómo encarás las próximas 2 semanas?'), t('Para competir conviene')], margen: 12,
    notas: [t('Descarga (taper)', { label: 'Tres planes comparados, con el número final de cada uno' }), t('Llegás fresca para competir', { label: 'Para competir, poca carga es bueno: el mensaje cambia de sentido' })] },
  { nombre: 'm09-equipo', ruta: '/equipo', zona: [t('3 de 6 atletas'), t('Martina', { exacto: false, n: -1 })], margen: 12, extraAbajo: 30,
    notas: [t('3 de 6 atletas', { label: 'Para el entrenador de ATUK: cuántos necesitan bajar la carga' }), t('Riesgo alto', { label: 'Ordenados de mayor a menor riesgo: primero, a quién llamar' })] },
  { nombre: 'm10-datos', ruta: '/datos', zona: [t('Calidad del dato'), t('Decisión:')], margen: 12,
    notas: [t('Yoga y HIIT con el mismo pulso', { label: 'El hallazgo: el dataset real no distingue intensidad por tipo' }), t('Decisión:', { label: 'La decisión que sale del dato, explicada en la misma pantalla' })] },
  { nombre: 'm11-tendencias', ruta: '/tendencias', zona: [t('Tonelaje semana'), t('La semana 12 creció')], margen: 12,
    notas: [t('+39 %', { label: 'Lo que cambió contra la semana anterior' }), t('La semana 12 creció', { label: 'El porqué de la alerta: fuerza y cardio subieron a la vez' })] },
  { nombre: 'm12-plan', ruta: '/plan', zona: [t('Tu base es de'), t('WOD metabólico')], margen: 12, extraAbajo: 60,
    notas: [t('Tu base es de', { label: 'Un presupuesto semanal para quedar en la zona óptima' }), t('Fuerza · tren inferior', { label: 'Hoy ya viene con el recorte de la pantalla Hoy' })] },
];

function locator(page, nota) {
  const loc = nota.s ? page.locator(nota.s) : page.getByText(nota.t, { exact: Boolean(nota.exacto) });
  return nota.n === -1 ? loc.last() : loc.nth(nota.n ?? 0);
}

async function rect(page, nota) {
  const handle = await locator(page, nota).elementHandle({ timeout: 4000 }).catch(() => null);
  if (!handle) return null;
  return handle.evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; });
}

const ANCHO_IMAGEN = 560;
const ANCHO_ETIQUETA = 380;
const ROJO = '#EF1E22';

async function componer(browser, png, clip, notas, file) {
  const k = Math.min(1.5, ANCHO_IMAGEN / clip.width);
  const pad = 44;
  const imgW = clip.width * k, imgH = clip.height * k;
  const lx = pad + imgW + 80;
  const W = Math.ceil(lx + ANCHO_ETIQUETA + pad);
  const pts = notas.map((n) => {
    const cx = n.x - clip.x, cy = n.y - clip.y;
    let tx = cx + n.w + 8, ty = cy + n.h / 2;
    if (n.en === 'centro') [tx, ty] = [cx + n.w / 2, cy + n.h / 2];
    tx = pad + Math.max(4, Math.min(clip.width - 4, tx)) * k;
    ty = pad + Math.max(4, Math.min(clip.height - 4, ty)) * k;
    return { label: n.label, tx, ty };
  });
  pts.sort((a, b) => a.ty - b.ty).forEach((p, i) => (p.i = i + 1));
  const page = await browser.newPage({ viewport: { width: W, height: 400 }, deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><html><head>
    <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@1,800&family=Inter:wght@500;600&display=swap" rel="stylesheet">
    <style>
    body{margin:0;width:${W}px;background:radial-gradient(900px 500px at 15% 0%,rgba(239,30,34,.22),transparent 60%),radial-gradient(700px 400px at 100% 100%,rgba(239,30,34,.12),transparent 60%),#0B0B0C;font-family:Inter,system-ui,sans-serif;position:relative}
    body:before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:40px 40px}
    img{position:absolute;left:${pad}px;top:${pad}px;width:${imgW}px;border-radius:22px;box-shadow:0 30px 80px rgba(239,30,34,.25),0 0 0 1px rgba(255,255,255,.08)}
    .tag{position:absolute;left:${lx}px;width:${ANCHO_ETIQUETA}px;box-sizing:border-box;display:flex;align-items:flex-start;gap:14px;padding:16px 18px;border-radius:20px;background:#16171B;border:1px solid #2A2C34;border-left:4px solid ${ROJO};color:#F4F4F6;font-weight:600;font-size:21px;line-height:1.32;box-shadow:0 10px 30px rgba(0,0,0,.45)}
    .n{flex:none;width:34px;height:34px;border-radius:50%;background:${ROJO};color:#fff;display:grid;place-items:center;font:800 italic 20px 'Barlow Condensed',sans-serif}
    svg{position:absolute;left:0;top:0;overflow:visible}
  </style></head><body>
    <img src="data:image/png;base64,${png.toString('base64')}" />
    ${pts.map((p) => `<div class="tag"><span class="n">${p.i}</span><span>${p.label}</span></div>`).join('')}
    <svg id="flechas"></svg>
  </body></html>`);
  await page.waitForTimeout(600);
  await page.evaluate(({ pts, pad, imgH, lx, ROJO }) => {
    const tags = [...document.querySelectorAll('.tag')];
    const orden = pts.map((p, i) => ({ ...p, el: tags[i] })).sort((a, b) => a.ty - b.ty);
    let piso = pad;
    for (const p of orden) {
      const h = p.el.offsetHeight;
      p.top = Math.max(piso, p.ty - h / 2);
      p.el.style.top = `${p.top}px`;
      p.sy = p.top + Math.min(h / 2, 30);
      piso = p.top + h + 16;
    }
    const H = Math.ceil(Math.max(pad * 2 + imgH, piso + pad - 16));
    document.body.style.height = `${H}px`;
    const svg = document.getElementById('flechas');
    svg.setAttribute('width', document.body.offsetWidth);
    svg.setAttribute('height', H);
    svg.innerHTML = orden.map((p) => {
      const sx = lx - 4, mx = (sx + p.tx) / 2;
      return `<path d="M${sx},${p.sy} C${mx},${p.sy} ${mx},${p.ty} ${p.tx},${p.ty}" stroke="${ROJO}" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="${p.tx}" cy="${p.ty}" r="10" fill="${ROJO}" stroke="#0B0B0C" stroke-width="4"/>`;
    }).join('');
  }, { pts, pad, imgH, lx, ROJO });
  const alto = await page.evaluate(() => document.body.offsetHeight);
  await page.setViewportSize({ width: W, height: alto });
  await page.screenshot({ path: file });
  await page.close();
}

const browser = await chromium.launch();
for (const cap of CAPTURAS) {
  if (SOLO && cap.nombre !== SOLO) continue;
  const page = await browser.newPage({ viewport: cap.viewport ?? CELULAR, deviceScaleFactor: 2, colorScheme: 'dark' });
  await page.goto(BASE + cap.ruta);
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2500);
  if (cap.accion) { await cap.accion(page); await page.waitForTimeout(900); }
  let clip = cap.clip;
  if (cap.zona) {
    const rs = [];
    for (const z of cap.zona) { const r = await rect(page, z); if (!r) throw new Error(`${cap.nombre}: no encontré ${z.s ?? z.t}`); rs.push(r); }
    const m = cap.margen ?? 16;
    const x = 0, y = Math.min(...rs.map((r) => r.y)) - m - (cap.extraArriba ?? 0);
    const y2 = Math.max(...rs.map((r) => r.y + r.h)) + m + (cap.extraAbajo ?? 0);
    clip = { x, y: Math.max(0, y), width: 390, height: y2 - Math.max(0, y) };
  }
  clip = { x: Math.round(clip.x), y: Math.round(clip.y), width: Math.round(clip.width), height: Math.round(clip.height) };
  const notas = [];
  for (const n of cap.notas) { const r = await rect(page, n); if (r) notas.push({ ...n, ...r }); else console.warn('  sin elemento:', cap.nombre, n.label); }
  const png = await page.screenshot({ clip });
  await componer(browser, png, clip, notas, join(OUT, `${cap.nombre}.png`));
  console.log('ok', cap.nombre, `${notas.length}/${cap.notas.length}`, `${clip.width}×${clip.height}`);
  await page.close();
}
await browser.close();
