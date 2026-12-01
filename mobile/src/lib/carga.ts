// Carga de entrenamiento y fatiga acumulada.
// TRIMP de Banister para cada sesión y ACWR: carga media de los últimos 7 días / media de los últimos 28.

export type Tipo = 'fuerza' | 'wod' | 'carrera';

export interface Sesion {
  id: string;
  fecha: string; // AAAA-MM-DD
  tipo: Tipo;
  minutos: number;
  fcProm: number;
  tonelaje?: number; // kg levantados en total (fuerza)
  km?: number; // distancia (carrera)
  nota?: string;
}

export interface Atleta {
  nombre: string;
  sexo: 'F' | 'M';
  fcReposo: number;
  fcMax: number;
}

export const NOMBRE_TIPO: Record<Tipo, string> = { fuerza: 'Fuerza', wod: 'WOD metabólico', carrera: 'Carrera / OCR' };

export function trimp(s: Pick<Sesion, 'minutos' | 'fcProm'>, a: Atleta): number {
  const hrr = Math.min(Math.max((s.fcProm - a.fcReposo) / (a.fcMax - a.fcReposo), 0), 1);
  const [k, b] = a.sexo === 'F' ? [0.86, 1.67] : [0.64, 1.92];
  return Math.round(s.minutos * hrr * k * Math.exp(b * hrr));
}

// Factor muscular: la FC subestima el esfuerzo de una sesión de fuerza pesada,
// así que el tonelaje suma carga (1 punto cada 400 kg, tope +60 %).
export function cargaSesion(s: Sesion, a: Atleta): number {
  const base = trimp(s, a);
  if (s.tipo !== 'fuerza' || !s.tonelaje) return base;
  return Math.round(base * (1 + Math.min(s.tonelaje / 400 / 100, 0.6)));
}

export interface Dia {
  fecha: string;
  fuerza: number;
  cardio: number; // wod + carrera
  total: number;
  aguda: number;
  cronica: number;
  acwr: number | null;
}

const DIA = 86400000;
export const sumarDias = (fecha: string, n: number) => new Date(Date.parse(fecha) + n * DIA).toISOString().slice(0, 10);

export function serie(sesiones: Sesion[], a: Atleta, desde: string, hasta: string): Dia[] {
  const porDia = new Map<string, { fuerza: number; cardio: number }>();
  for (const s of sesiones) {
    const d = porDia.get(s.fecha) ?? { fuerza: 0, cardio: 0 };
    if (s.tipo === 'fuerza') d.fuerza += cargaSesion(s, a);
    else d.cardio += cargaSesion(s, a);
    porDia.set(s.fecha, d);
  }
  const totales: number[] = [];
  const dias: Dia[] = [];
  const media = (n: number) => totales.slice(-n).reduce((x, y) => x + y, 0) / n;
  for (let f = desde, i = 0; f <= hasta; f = sumarDias(f, 1), i++) {
    const d = porDia.get(f) ?? { fuerza: 0, cardio: 0 };
    const total = d.fuerza + d.cardio;
    totales.push(total);
    const aguda = media(7), cronica = media(28);
    // con menos de 4 semanas de historia la crónica todavía no es confiable
    dias.push({ fecha: f, ...d, total, aguda: Math.round(aguda), cronica: Math.round(cronica), acwr: i >= 27 && cronica > 0 ? Math.round((aguda / cronica) * 100) / 100 : null });
  }
  return dias;
}

export type Zona = 'baja' | 'optima' | 'alerta' | 'riesgo';
export const zona = (acwr: number): Zona => (acwr < 0.8 ? 'baja' : acwr <= 1.3 ? 'optima' : acwr <= 1.5 ? 'alerta' : 'riesgo');

export const ZONAS: Record<Zona, { nombre: string; texto: string }> = {
  baja: { nombre: 'Carga baja', texto: 'Estás entrenando menos de lo que tu cuerpo ya tolera. Podés sumar.' },
  optima: { nombre: 'Zona óptima', texto: 'La carga de esta semana está en línea con tu base. Seguí el plan.' },
  alerta: { nombre: 'Precaución', texto: 'Esta semana subiste más rápido que tu base. Conviene aflojar.' },
  riesgo: { nombre: 'Riesgo alto', texto: 'La carga aguda supera en más del 50 % a tu base: priorizá recuperar.' },
};

// Índice Hybrid-Score de 0 a 100: 100 en ACWR 1,0 y baja a medida que se aleja de la zona óptima
export function indice(acwr: number): number {
  const distancia = acwr < 1 ? (1 - acwr) / 0.5 : (acwr - 1) / 0.6;
  return Math.max(0, Math.round(100 - distancia * 70));
}

// Cuánto bajar la intensidad hoy para que la carga de los últimos 7 días no pase de 1,3 × la base.
// La sesión de hoy entra en la ventana de 7 días y sale la de hace 7 días.
export function recomendacion(dias: Dia[], cargaPlaneada: number) {
  const hoy = dias[dias.length - 1];
  const sale = dias[dias.length - 7]?.total ?? 0;
  const ultimos6 = dias.slice(-6).reduce((x, d) => x + d.total, 0) - hoy.total;
  const maxHoy = Math.max(0, 1.3 * hoy.cronica * 7 - ultimos6);
  void sale;
  if (cargaPlaneada <= 0) return { recorte: 0, maxHoy: Math.round(maxHoy) };
  const recorte = Math.min(100, Math.max(0, Math.round(((1 - maxHoy / cargaPlaneada) * 100) / 5) * 5));
  return { recorte, maxHoy: Math.round(maxHoy) };
}
