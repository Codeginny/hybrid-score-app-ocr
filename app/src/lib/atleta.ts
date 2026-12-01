// Atleta de demostración: 12 semanas de entrenamiento híbrido SIMULADAS.
// Las frecuencias cardíacas salen de las medianas reales del dataset (nivel intermedio).
import datos from '../data/dataset.json';
import { sumarDias, type Atleta, type Sesion, type Tipo } from './carga';

const nivel2 = datos.porNivel.find((n) => n.nivel === 2)!;

export const ATLETA: Atleta = { nombre: 'Martina', sexo: 'F', fcReposo: Math.round(nivel2.fcReposo), fcMax: nivel2.fcMax };

export const HOY = '2026-11-30';
export const CARRERA = { nombre: 'Carrera de obstáculos · 10 km', fecha: '2026-12-13' };

// generador con semilla: la demo se ve igual cada vez
function azar(semilla: number) {
  return () => {
    semilla |= 0; semilla = (semilla + 0x6d2b79f5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// semana tipo: lunes fuerza, martes WOD, miércoles fuerza pesada, viernes carrera, sábado fondo
const SEMANA: (null | { tipo: Tipo; minutos: number; fc: number; ton?: number; km?: number })[] = [
  { tipo: 'fuerza', minutos: 60, fc: 128, ton: 9000 },
  { tipo: 'wod', minutos: 40, fc: 158 },
  { tipo: 'fuerza', minutos: 70, fc: 132, ton: 12000 },
  null,
  { tipo: 'carrera', minutos: 45, fc: 150, km: 8 },
  { tipo: 'carrera', minutos: 75, fc: 146, km: 13 },
  null,
];

export function historial(): Sesion[] {
  const r = azar(42);
  const inicio = sumarDias(HOY, -84); // 12 semanas atrás: hoy es el lunes siguiente
  const sesiones: Sesion[] = [];
  for (let d = 0; d < 84; d++) {
    const semana = Math.floor(d / 7);
    // progresión suave y un bloque de choque en las semana 12 (lo que dispara la alerta)
    const progreso = 1 + semana * 0.02 + (semana >= 11 ? 0.4 : 0);
    const delDia = [SEMANA[d % 7]];
    if (semana >= 11 && d % 7 === 3) delDia.push({ tipo: 'wod', minutos: 35, fc: 160 });
    for (const p of delDia) {
      if (!p) continue;
      sesiones.push({
        id: `demo-${d}-${p.tipo}`,
        fecha: sumarDias(inicio, d),
        tipo: p.tipo,
        minutos: Math.round(p.minutos * progreso * (0.9 + r() * 0.2)),
        fcProm: Math.round(p.fc + (r() - 0.5) * 8 + (semana >= 11 ? 3 : 0)),
        tonelaje: p.ton ? Math.round((p.ton * progreso * (0.9 + r() * 0.2)) / 100) * 100 : undefined,
        km: p.km ? Math.round(p.km * progreso * 10) / 10 : undefined,
      });
    }
  }
  return sesiones;
}
