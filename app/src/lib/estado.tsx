// Sesiones del atleta: el historial de la demo más las que se cargan en este navegador.
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { ATLETA, HOY, historial } from './atleta';
import { serie, sumarDias, type Dia, type Sesion } from './carga';

const CLAVE = 'hybrid-score:sesiones';

const leer = (): Sesion[] => {
  try { return JSON.parse(localStorage.getItem(CLAVE) ?? '[]'); } catch { return []; }
};

interface Estado {
  sesiones: Sesion[];
  propias: Sesion[];
  dias: Dia[];
  agregar: (s: Sesion) => void;
  quitar: (id: string) => void;
}

const Contexto = createContext<Estado | null>(null);

export function ProveedorEstado({ children }: { children: ReactNode }) {
  const [propias, setPropias] = useState<Sesion[]>(leer);
  const guardar = (lista: Sesion[]) => {
    setPropias(lista);
    try { localStorage.setItem(CLAVE, JSON.stringify(lista)); } catch { /* sin almacenamiento: queda en memoria */ }
  };
  const valor = useMemo(() => {
    const sesiones = [...historial(), ...propias];
    return {
      sesiones,
      propias,
      dias: serie(sesiones, ATLETA, sumarDias(HOY, -84), HOY),
      agregar: (s: Sesion) => guardar([...propias, s]),
      quitar: (id: string) => guardar(propias.filter((p) => p.id !== id)),
    };
  }, [propias]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export const useEstado = () => useContext(Contexto)!;
