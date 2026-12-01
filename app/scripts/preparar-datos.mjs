// Lee el dataset público de Kaggle y deja un resumen en src/data/dataset.json.
// Uso: node scripts/preparar-datos.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const CSV = new URL('../../datos/gym_members_exercise_tracking.csv', import.meta.url);
const SALIDA = new URL('../src/data/dataset.json', import.meta.url);

const [encabezado, ...lineas] = readFileSync(CSV, 'utf8').trim().split('\n');
const cols = encabezado.split(',');
const filas = lineas.map((l) => Object.fromEntries(l.split(',').map((v, i) => [cols[i], isNaN(+v) ? v : +v])));

// TRIMP de Banister: minutos × reserva de FC × factor exponencial según sexo
export const trimp = (min, prom, max, reposo, sexo) => {
  const hrr = Math.min(Math.max((prom - reposo) / (max - reposo), 0), 1);
  const [a, b] = sexo === 'Female' ? [0.86, 1.67] : [0.64, 1.92];
  return min * hrr * a * Math.exp(b * hrr);
};

const sesiones = filas.map((f) => ({
  tipo: f.Workout_Type,
  nivel: f.Experience_Level,
  sexo: f.Gender,
  minutos: Math.round(f['Session_Duration (hours)'] * 60),
  fcProm: f.Avg_BPM,
  fcMax: f.Max_BPM,
  fcReposo: f.Resting_BPM,
  calorias: f.Calories_Burned,
  frecuencia: f['Workout_Frequency (days/week)'],
  trimp: Math.round(trimp(f['Session_Duration (hours)'] * 60, f.Avg_BPM, f.Max_BPM, f.Resting_BPM, f.Gender)),
}));

const prom = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const mediana = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const r1 = (x) => Math.round(x * 10) / 10;

const porTipo = ['Strength', 'HIIT', 'Cardio', 'Yoga'].map((tipo) => {
  const g = sesiones.filter((s) => s.tipo === tipo);
  return { tipo, n: g.length, fcProm: r1(prom(g.map((s) => s.fcProm))), minutos: r1(prom(g.map((s) => s.minutos))), calorias: Math.round(prom(g.map((s) => s.calorias))), trimp: Math.round(prom(g.map((s) => s.trimp))) };
});

const porNivel = [1, 2, 3].map((nivel) => {
  const g = sesiones.filter((s) => s.nivel === nivel);
  return { nivel, n: g.length, frecuencia: r1(prom(g.map((s) => s.frecuencia))), minutos: r1(prom(g.map((s) => s.minutos))), trimp: Math.round(prom(g.map((s) => s.trimp))), fcReposo: r1(prom(g.map((s) => s.fcReposo))), fcProm: mediana(g.map((s) => s.fcProm)), fcMax: mediana(g.map((s) => s.fcMax)) };
});

// histograma de TRIMP por sesión
const ancho = 25;
const histograma = [];
for (let desde = 0; desde < 275; desde += ancho) {
  histograma.push({ rango: `${desde}–${desde + ancho}`, n: sesiones.filter((s) => s.trimp >= desde && s.trimp < desde + ancho).length });
}

// calidad del dato
const claves = new Set(lineas);
const calidad = {
  filas: sesiones.length,
  columnas: cols.length,
  nulos: lineas.filter((l) => l.split(',').some((v) => v === '')).length,
  duplicados: lineas.length - claves.size,
  rangoFcPorTipo: r1(Math.max(...porTipo.map((t) => t.fcProm)) - Math.min(...porTipo.map((t) => t.fcProm))),
  rangoTrimpPorTipo: Math.max(...porTipo.map((t) => t.trimp)) - Math.min(...porTipo.map((t) => t.trimp)),
  sinFechas: !cols.some((c) => /date|fecha/i.test(c)),
};

// muestra para el gráfico de dispersión (cada 3 filas, para que pese poco)
const dispersion = sesiones.filter((_, i) => i % 3 === 0).map((s) => ({ minutos: s.minutos, trimp: s.trimp, tipo: s.tipo }));

writeFileSync(SALIDA, JSON.stringify({ fuente: 'Gym Members Exercise Tracking (Kaggle)', porTipo, porNivel, histograma, calidad, dispersion }, null, 2) + '\n');
console.log(`${sesiones.length} sesiones · TRIMP medio ${Math.round(prom(sesiones.map((s) => s.trimp)))}`);
console.log(porTipo, porNivel, calidad);
