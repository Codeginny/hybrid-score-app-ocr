import { useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ATLETA, CARRERA, HOY } from '../lib/atleta';
import { serie, sumarDias, type Sesion } from '../lib/carga';
import { useEstado } from '../lib/estado';

// tres formas de encarar las dos semanas previas a la carrera
const PLANES = {
  igual: { nombre: 'Seguir como esta semana', factor: 1.4 },
  plan: { nombre: 'Plan normal', factor: 1.1 },
  taper: { nombre: 'Descarga (taper)', factor: 0.85 },
} as const;
type Plan = keyof typeof PLANES;

const SEMANA = [
  { tipo: 'fuerza', minutos: 60, fcProm: 128, tonelaje: 9000 }, { tipo: 'wod', minutos: 40, fcProm: 158 }, { tipo: 'fuerza', minutos: 65, fcProm: 130, tonelaje: 12000 },
  null, { tipo: 'carrera', minutos: 45, fcProm: 150 }, { tipo: 'carrera', minutos: 70, fcProm: 146 }, null,
] as const;

export default function Carrera() {
  const { sesiones } = useEstado();
  const [plan, setPlan] = useState<Plan>('taper');

  const proyecciones = useMemo(() => Object.fromEntries((Object.keys(PLANES) as Plan[]).map((p) => {
    const futuras: Sesion[] = [];
    for (let d = 1; sumarDias(HOY, d) < CARRERA.fecha; d++) {
      const s = SEMANA[d % 7];
      if (s) futuras.push({ id: `f${d}`, fecha: sumarDias(HOY, d), tipo: s.tipo, minutos: Math.round(s.minutos * PLANES[p].factor), fcProm: s.fcProm, tonelaje: 'tonelaje' in s ? s.tonelaje : undefined });
    }
    return [p, serie([...sesiones, ...futuras], ATLETA, sumarDias(HOY, -84), CARRERA.fecha)];
  })) as Record<Plan, ReturnType<typeof serie>>, [sesiones]);

  const datos = proyecciones.taper.slice(-28).map((d, i) => ({
    dia: new Date(d.fecha + 'T12:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }),
    ...Object.fromEntries((Object.keys(PLANES) as Plan[]).map((p) => [p, proyecciones[p].slice(-28)[i].acwr])),
  }));
  const final = proyecciones[plan].at(-1)!.acwr!;
  // para competir se busca llegar descansada: un ACWR un poco bajo es bueno
  const llegada = final < 0.6 ? { txt: 'Desentrenada: bajaste de más', cls: 'z-baja' } : final <= 0.95 ? { txt: 'Llegás fresca para competir', cls: 'z-optima' } : final <= 1.2 ? { txt: 'Llegás con algo de carga', cls: 'z-alerta' } : { txt: 'Llegás cansada', cls: 'z-riesgo' };

  return (
    <>
      <div className="cabecera"><div><span className="etiqueta">{CARRERA.nombre}</span><h1>¿Cómo llegás el {new Date(CARRERA.fecha + 'T12:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'long' })}?</h1></div></div>
      <div className="grilla">
        <section className="tarjeta c4">
          <span className="etiqueta">Elegí cómo encarar las próximas 2 semanas</span>
          <div className="tipos" style={{ flexDirection: 'column', marginTop: 12 }}>
            {(Object.keys(PLANES) as Plan[]).map((p) => (
              <button key={p} type="button" aria-pressed={plan === p} onClick={() => setPlan(p)}>{PLANES[p].nombre} · {Math.round(PLANES[p].factor * 100)} % del volumen</button>
            ))}
          </div>
          <div className="tarjeta recomendacion" style={{ marginTop: 16 }}>
            <span className="etiqueta">El día de la carrera</span>
            <p className="grande mono">ACWR {final.toFixed(2).replace('.', ',')}</p>
            <span className={`pildora ${llegada.cls}`}>{llegada.txt}</span>
          </div>
        </section>
        <section className="tarjeta c8">
          <h3>Proyección de la fatiga hasta la carrera</h3>
          <p className="suave" style={{ marginBottom: 12 }}>Lo que ya entrenaste más lo que planeás. La línea punteada es el día de la carrera.</p>
          <div style={{ height: 320 }}>
            <ResponsiveContainer>
              <LineChart data={datos} margin={{ left: -18, right: 8 }}>
                <CartesianGrid stroke="#2a2c34" vertical={false} />
                <ReferenceArea y1={0.8} y2={1.3} fill="#34d399" fillOpacity={0.08} />
                <ReferenceLine x={datos.at(-1)!.dia} stroke="#9a9caa" strokeDasharray="4 4" />
                <XAxis dataKey="dia" stroke="#9a9caa" fontSize={12} interval={4} />
                <YAxis domain={[0.5, 1.7]} stroke="#9a9caa" fontSize={12} />
                <Tooltip contentStyle={{ background: '#16171b', border: '1px solid #2a2c34', borderRadius: 12 }} />
                {(Object.keys(PLANES) as Plan[]).map((p) => (
                  <Line key={p} dataKey={p} name={PLANES[p].nombre} dot={false} stroke={p === plan ? '#ef1e22' : '#4a4d58'} strokeWidth={p === plan ? 3 : 2} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </>
  );
}
