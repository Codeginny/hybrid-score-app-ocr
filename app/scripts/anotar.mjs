// Capturas anotadas para el caso de estudio: un recorte de una zona de la pantalla real,
// agrandado, con etiquetas numeradas a la derecha (celestes = decisión que funciona, ámbar = para mejorar).
// Basado en el generador de Synthetica Health. Uso, con la app corriendo:
//   node scripts/anotar.mjs <carpeta-salida> [nombre]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://localhost:5320';
const OUT = process.argv[2] ?? '../docs/capturas';
const SOLO = process.argv[3];
mkdirSync(OUT, { recursive: true });

const ESCRITORIO = { width: 1100, height: 900 };
const tarjeta = (texto) => ({ s: `section.tarjeta:has(h3:text-is("${texto}"))` });

const CAPTURAS = [
  {
    nombre: 'h01-bienvenida', ruta: '/', viewport: { width: 1100, height: 760 },
    zona: [{ s: 'h1' }, { t: 'Cómo se calcula' }], margen: 18, ancho: 560,
    notas: [
      { s: 'h1', label: 'La promesa en una línea: entrenar fuerte sin llegar roto a la carrera' },
      { t: 'Probar la demo', label: 'Se prueba sin registrarse: la atleta demo ya tiene 12 semanas cargadas' },
    ],
  },
  {
    nombre: 'h02-indice', ruta: '/hoy',
    zona: [{ s: 'section.tarjeta.c4' }], margen: 12,
    notas: [
      { s: '.anillo', en: 'centro', label: 'Un solo número de 0 a 100 para decidir en dos segundos' },
      { s: 'section.c4 .pildora', label: 'La zona con color y con nombre: no depende solo del color' },
    ],
  },
  {
    nombre: 'h03-recomendacion', ruta: '/hoy',
    zona: [{ s: 'section.recomendacion' }], margen: 12, ancho: 600,
    notas: [
      { s: '.recomendacion .grande', label: 'La métrica técnica traducida a una acción: cuánto aflojar hoy' },
      { t: 'sobre tu base', label: 'El porqué a la vista: esta semana va un 31 % arriba de la base' },
    ],
  },
  {
    nombre: 'h04-fatiga', ruta: '/hoy',
    zona: [tarjeta('Fatiga acumulada · últimas 8 semanas')], margen: 12,
    notas: [
      { s: '.recharts-reference-area', n: 0, en: 'centro', label: 'La franja verde marca la zona sana: se lee sin conocer la fórmula' },
      { s: '.recharts-line-curve', en: 'centro', label: 'El pico es la semana de choque: subió más rápido que su base' },
    ],
  },
  {
    nombre: 'h05-registrar', ruta: '/registrar',
    zona: [{ s: 'label#tipo' }, { s: 'aside .recomendacion' }], margen: 14,
    notas: [
      { s: '.tipos', label: 'Tres tipos de sesión, uno por cada parte del entrenamiento híbrido' },
      { s: 'aside .recomendacion .grande', label: 'La carga se calcula mientras escribís, antes de guardar' },
    ],
  },
  {
    nombre: 'h06-registrar-error', ruta: '/registrar',
    accion: async (p) => { await p.fill('#fc', '40'); },
    zona: [{ s: 'label[for=fc]' }, { s: 'button[type=submit]' }], margen: 14, ancho: 520,
    notas: [
      { s: '#fc-ayuda', label: 'El error dice qué revisar y entre qué valores, con los datos de la atleta' },
      { s: 'button[type=submit]', label: 'No deja guardar un pulso imposible: el dato malo no entra al cálculo' },
    ],
  },
  {
    nombre: 'h07-carrera', ruta: '/carrera',
    zona: [{ s: 'section.tarjeta.c4' }], margen: 14,
    notas: [
      { t: 'Descarga (taper)', label: 'Tres planes para comparar, sin tener que cargar nada' },
      { s: 'section.c4 .recomendacion .pildora', label: 'Para competir, llegar con poca carga es bueno: el mensaje cambia de sentido' },
    ],
  },
  {
    nombre: 'h08-datos-calidad', ruta: '/datos',
    zona: [tarjeta('Calidad del dato')], margen: 12, ancho: 560,
    notas: [
      { t: 'Diferencia de FC entre tipos', label: 'Yoga y HIIT con el mismo pulso: el tipo de sesión no sirve para estimar intensidad' },
      { t: 'Nulos y duplicados', label: 'Limpio: 973 filas, sin nulos ni duplicados' },
    ],
  },
  {
    nombre: 'h09-datos-nivel', ruta: '/datos',
    zona: [tarjeta('Carga media por nivel de experiencia')], margen: 12,
    notas: [
      { s: 'section.tarjeta:has(h3:text-is("Carga media por nivel de experiencia")) .recharts-bar-rectangle', n: -1, en: 'arriba', label: 'Donde sí hay señal: los avanzados acumulan 204 de carga contra 119 de los iniciales' },
    ],
  },
];


function locator(page, nota) {
  const loc = nota.s ? page.locator(nota.s) : page.getByText(nota.t, { exact: Boolean(nota.exacto) });
  return nota.n === -1 ? loc.last() : loc.nth(nota.n ?? 0);
}

async function rect(page, nota) {
  const handle = await locator(page, nota).elementHandle({ timeout: 4000 }).catch(() => null);
  if (!handle) return null;
  return handle.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
  });
}

const ANCHO_IMAGEN = 620;
const ANCHO_ETIQUETA = 360;

async function componer(browser, png, clip, notas, file) {
  const k = Math.min(1.6, ANCHO_IMAGEN / clip.width);
  const pad = 40;
  const imgW = clip.width * k;
  const imgH = clip.height * k;
  const lx = pad + imgW + 70;
  const W = Math.ceil(lx + ANCHO_ETIQUETA + pad);
  const pts = notas.map((n, i) => {
    const cx = n.x - clip.x;
    const cy = n.y - clip.y;
    let tx = cx + n.w + 8;
    let ty = cy + n.h / 2;
    if (n.en === 'arriba') [tx, ty] = [cx + n.w / 2, cy - 8];
    if (n.en === 'abajo') [tx, ty] = [cx + n.w / 2, cy + n.h + 8];
    if (n.en === 'centro') [tx, ty] = [cx + n.w / 2, cy + n.h / 2];
    tx = pad + Math.max(4, Math.min(clip.width - 4, tx)) * k;
    ty = pad + Math.max(4, Math.min(clip.height - 4, ty)) * k;
    return { label: n.label, color: n.alerta ? '#F59E0B' : '#0EA5E9', tx, ty };
  });
  // Numeradas de arriba hacia abajo, en el orden en que se leen.
  pts.sort((a, b) => a.ty - b.ty).forEach((p, i) => (p.i = i + 1));
  console.log(pts.map((p) => `    ${p.i}. ${p.label}`).join('\n'));
  const page = await browser.newPage({ viewport: { width: W, height: 400 }, deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><html><head><style>
    body{margin:0;width:${W}px;background:linear-gradient(135deg,#F5F3FF,#E0F2FE);font-family:Inter,system-ui,sans-serif;position:relative}
    img{position:absolute;left:${pad}px;top:${pad}px;width:${imgW}px;border-radius:18px;box-shadow:0 20px 50px rgba(76,29,149,.25),0 0 0 1px rgba(14,165,233,.25)}
    .tag{position:absolute;left:${lx}px;width:${ANCHO_ETIQUETA}px;box-sizing:border-box;display:flex;align-items:flex-start;gap:12px;padding:14px 18px;border-radius:20px;color:#fff;font-weight:600;font-size:22px;line-height:1.3;box-shadow:0 8px 20px rgba(15,23,42,.18)}
    .n{flex:none;width:32px;height:32px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:18px;font-weight:800}
    svg{position:absolute;left:0;top:0;overflow:visible}
  </style></head><body>
    <img src="data:image/png;base64,${png.toString('base64')}" />
    ${pts.map((p) => `<div class="tag" style="background:${p.color}"><span class="n" style="color:${p.color}">${p.i}</span><span>${p.label}</span></div>`).join('')}
    <svg id="flechas"></svg>
  </body></html>`);
  // Etiquetas apiladas a la altura de su punto, sin superponerse (con su alto real).
  await page.evaluate(({ pts, pad, imgH, lx }) => {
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
      const sx = lx - 4;
      const mx = (sx + p.tx) / 2;
      return `<path d="M${sx},${p.sy} C${mx},${p.sy} ${mx},${p.ty} ${p.tx},${p.ty}" stroke="${p.color}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${p.tx}" cy="${p.ty}" r="9" fill="${p.color}" stroke="#fff" stroke-width="3"/>`;
    }).join('');
  }, { pts, pad, imgH, lx });
  const alto = await page.evaluate(() => document.body.offsetHeight);
  await page.setViewportSize({ width: W, height: alto });
  await page.screenshot({ path: file });
  await page.close();
}

const browser = await chromium.launch();
for (const cap of CAPTURAS) {
  if (SOLO && cap.nombre !== SOLO) continue;
  const page = await browser.newPage({ viewport: cap.viewport ?? ESCRITORIO, deviceScaleFactor: 2, colorScheme: 'dark' });
  
  if (cap.ruta) {
    await page.goto(BASE + cap.ruta);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(800);
  }
  if (cap.accion) {
    await cap.accion(page);
    await page.waitForTimeout(900);
  }
  for (const s of ['.nav', ...(cap.ocultar ?? [])]) await page.locator(s).evaluateAll((els) => els.forEach((el) => (el.style.visibility = 'hidden')));
  // Los gráficos terminan de medirse un rato después de cargar.
  await page.waitForTimeout(1200);
  await page.evaluate(() => scrollTo(0, 0));
  let clip = cap.clip;
  if (cap.zona) {
    const rs = [];
    for (const z of cap.zona) {
      const r = await rect(page, z);
      if (!r) throw new Error(`${cap.nombre}: no encontré la zona ${z.s ?? z.t}`);
      rs.push(r);
    }
    const m = cap.margen ?? 16;
    const x = Math.min(...rs.map((r) => r.x)) - m;
    const y = Math.min(...rs.map((r) => r.y)) - m - (cap.extraArriba ?? 0);
    const x2 = Math.max(...rs.map((r) => r.x + r.w)) + m;
    const y2 = Math.max(...rs.map((r) => r.y + r.h)) + m + (cap.extraAbajo ?? 0);
    clip = { x: Math.max(0, x), y: Math.max(0, y), width: Math.min(cap.ancho ?? Infinity, x2 - x), height: y2 - y };
  }
  clip = { x: Math.round(clip.x), y: Math.round(clip.y), width: Math.round(clip.width), height: Math.round(clip.height) };
  const notas = [];
  for (const n of cap.notas) {
    const r = await rect(page, n);
    if (r) notas.push({ ...n, ...r });
    else console.warn('  sin elemento:', cap.nombre, n.label);
  }
  const png = await page.screenshot({ clip, fullPage: true });
  await componer(browser, png, clip, notas, join(OUT, `${cap.nombre}.png`));
  console.log('ok', cap.nombre, `${notas.length}/${cap.notas.length}`, `${clip.width}×${clip.height}`);
  await page.close();
}
await browser.close();
