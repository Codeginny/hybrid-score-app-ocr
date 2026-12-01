// Datos de la demo. TODO lo de acá es SIMULADO: la atleta, su equipo y sus 12 semanas.
// Las frecuencias cardíacas salen de las medianas reales del dataset (nivel intermedio).
import datos from '../data/dataset.json';
import { serie, sumarDias, type Atleta, type Sesion, type Tipo } from './carga';

const nivel2 = datos.porNivel.find((n) => n.nivel === 2)!;

export const ATLETA: Atleta = { nombre: 'Martina', sexo: 'F', fcReposo: Math.round(nivel2.fcReposo), fcMax: nivel2.fcMax };
export const HOY = '2026-11-30';
export const CARRERA = { nombre: 'Carrera de obstáculos ATUK · 10 km', fecha: '2026-12-13', lugar: 'Catamarca' };

function azar(semilla: number) {
  return () => {
    semilla |= 0; semilla = (semilla + 0x6d2b79f5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Plan = { tipo: Tipo; minutos: number; fc: number; ton?: number; km?: number; nombre: string };

// semana tipo: lunes fuerza, martes WOD, miércoles fuerza pesada, viernes carrera, sábado fondo
export const SEMANA_TIPO: (Plan | null)[] = [
  { tipo: 'fuerza', minutos: 60, fc: 128, ton: 9000, nombre: 'Fuerza · tren inferior' },
  { tipo: 'wod', minutos: 40, fc: 158, nombre: 'WOD metabólico' },
  { tipo: 'fuerza', minutos: 70, fc: 132, ton: 12000, nombre: 'Fuerza pesada · tirones' },
  null,
  { tipo: 'carrera', minutos: 45, fc: 150, km: 8, nombre: 'Rodaje con cambios de ritmo' },
  { tipo: 'carrera', minutos: 75, fc: 146, km: 13, nombre: 'Fondo con obstáculos' },
  null,
];

// choque: cuánto se pasa de rosca en la última semana (1 = nada)
export function historial(semilla = 42, choque = 1.4, escala = 1): Sesion[] {
  const r = azar(semilla);
  const inicio = sumarDias(HOY, -84);
  const sesiones: Sesion[] = [];
  for (let d = 0; d < 84; d++) {
    const semana = Math.floor(d / 7);
    const progreso = (1 + semana * 0.02 + (semana >= 11 ? choque - 1 : 0)) * escala;
    const delDia: (Plan | null)[] = [SEMANA_TIPO[d % 7]];
    if (choque > 1.2 && semana >= 11 && d % 7 === 3) delDia.push({ tipo: 'wod', minutos: 35, fc: 160, nombre: 'WOD extra' });
    for (const p of delDia) {
      if (!p) continue;
      sesiones.push({
        id: `demo-${semilla}-${d}-${p.tipo}`,
        fecha: sumarDias(inicio, d),
        tipo: p.tipo,
        minutos: Math.round(p.minutos * progreso * (0.9 + r() * 0.2)),
        fcProm: Math.round(p.fc + (r() - 0.5) * 8 + (semana >= 11 ? 3 : 0)),
        tonelaje: p.ton ? Math.round((p.ton * progreso * (0.9 + r() * 0.2)) / 100) * 100 : undefined,
        km: p.km ? Math.round(p.km * progreso * 10) / 10 : undefined,
        nota: p.nombre,
      });
    }
  }
  return sesiones;
}

// Equipo de la demo para la vista del entrenador ATUK
export const EQUIPO = [
  { nombre: 'Martina', rol: 'OCR 10 km', semilla: 42, choque: 1.4, escala: 1, sexo: 'F' as const },
  { nombre: 'Lucas', rol: 'OCR 21 km', semilla: 7, choque: 2.1, escala: 1.1, sexo: 'M' as const },
  { nombre: 'Sofía', rol: 'Trail 15 km', semilla: 11, choque: 1.05, escala: 0.9, sexo: 'F' as const },
  { nombre: 'Diego', rol: 'OCR 10 km', semilla: 23, choque: 1, escala: 0.75, sexo: 'M' as const },
  { nombre: 'Valentina', rol: 'Hyrox', semilla: 5, choque: 1.45, escala: 1.05, sexo: 'F' as const },
  { nombre: 'Tomás', rol: 'OCR 5 km', semilla: 31, choque: 0.6, escala: 0.8, sexo: 'M' as const },
].map((m) => {
  const a: Atleta = m.nombre === ATLETA.nombre ? ATLETA : { nombre: m.nombre, sexo: m.sexo, fcReposo: 60, fcMax: m.sexo === 'F' ? 179 : 185 };
  const dias = serie(historial(m.semilla, m.choque, m.escala), a, sumarDias(HOY, -84), HOY);
  return { ...m, dias, acwr: dias[dias.length - 1].acwr ?? 1 };
});

// Check-in matinal: cómo se siente hoy, de 1 a 5 (más es mejor) y horas de sueño
export interface CheckIn { fecha: string; sueno: number; calidad: number; piernas: number; animo: number; fcReposo: number }

// Disposición del día de 0 a 100: sueño, sensaciones y pulso en reposo contra el de siempre
export function disposicion(ci: CheckIn, fcBase: number): number {
  const sueno = Math.min(ci.sueno / 8, 1) * 30;
  const sensaciones = ((ci.calidad + ci.piernas + ci.animo - 3) / 12) * 45;
  const pulso = Math.max(0, 1 - Math.max(0, ci.fcReposo - fcBase) / 10) * 25;
  return Math.round(sueno + sensaciones + pulso);
}

// La sesión que toca hoy según el plan (lunes de fuerza), más pesada que la semana tipo
export const PLANEADA: Sesion = { id: 'plan', fecha: HOY, tipo: 'fuerza', minutos: 90, fcProm: 138, tonelaje: 16000, nota: 'Fuerza · tren inferior' };
