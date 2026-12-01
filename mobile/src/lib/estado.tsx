// Estado de la app: historial de la demo + lo que la atleta carga en la sesión.
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { ATLETA, HOY, historial, type CheckIn } from './atleta';
import { serie, sumarDias, type Atleta, type Dia, type Sesion } from './carga';

interface Estado {
  atleta: Atleta;
  sesiones: Sesion[];
  propias: Sesion[];
  dias: Dia[];
  checkIn: CheckIn | null;
  agregar: (s: Sesion) => void;
  quitar: (id: string) => void;
  guardarCheckIn: (c: CheckIn) => void;
  actualizarAtleta: (a: Partial<Atleta>) => void;
}

const Contexto = createContext<Estado | null>(null);
const BASE = historial();

export function ProveedorEstado({ children }: { children: ReactNode }) {
  const [propias, setPropias] = useState<Sesion[]>([]);
  const [checkIn, setCheckIn] = useState<CheckIn | null>(null);
  const [atleta, setAtleta] = useState<Atleta>(ATLETA);

  const valor = useMemo<Estado>(() => {
    const sesiones = [...BASE, ...propias].sort((a, b) => a.fecha.localeCompare(b.fecha));
    return {
      atleta,
      sesiones,
      propias,
      dias: serie(sesiones, atleta, sumarDias(HOY, -84), HOY),
      checkIn,
      agregar: (s) => setPropias((p) => [...p, s]),
      quitar: (id) => setPropias((p) => p.filter((s) => s.id !== id)),
      guardarCheckIn: setCheckIn,
      actualizarAtleta: (a) => setAtleta((x) => ({ ...x, ...a })),
    };
  }, [propias, checkIn, atleta]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export const useEstado = () => useContext(Contexto)!;

export const fechaLarga = (f: string) => new Date(f + 'T12:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
export const fechaCorta = (f: string) => new Date(f + 'T12:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
export const coma = (n: number, dec = 2) => n.toFixed(dec).replace('.', ',');
