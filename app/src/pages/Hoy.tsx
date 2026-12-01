import { Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Link } from 'react-router-dom';
import Anillo from '../components/Anillo';
import { ATLETA, CARRERA, HOY } from '../lib/atleta';
import { cargaSesion, indice, recomendacion, ZONAS, zona, type Sesion } from '../lib/carga';
import { useEstado } from '../lib/estado';

const fechaCorta = (f: string) => new Date(f + 'T12:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
const ejes = { stroke: '#9a9caa', fontSize: 12 };

// la sesión que tocaba hoy según el plan (lunes de fuerza)
const PLANEADA: Sesion = { id: 'plan', fecha: HOY, tipo: 'fuerza', minutos: 90, fcProm: 138, tonelaje: 16000 };

export default function Hoy() {
  const { dias } = useEstado();
  const hoy = dias[dias.length - 1];
  const acwr = hoy.acwr ?? 1;
  const z = zona(acwr);
  const planeada = cargaSesion(PLANEADA, ATLETA);
  const { recorte, maxHoy } = recomendacion(dias, planeada);
  const faltan = Math.round((Date.parse(CARRERA.fecha) - Date.parse(HOY)) / 86400000);

  const ultimas = dias.slice(-56).map((d) => ({ ...d, dia: fechaCorta(d.fecha) }));
  const semanas = Array.from({ length: 8 }, (_, i) => {
    const sem = dias.slice(-56 + i * 7, -56 + (i + 1) * 7 || undefined);
    return { semana: `S${i + 5}`, Fuerza: sem.reduce((a, d) => a + d.fuerza, 0), Cardio: sem.reduce((a, d) => a + d.cardio, 0) };
  });

  return (
    <>
      <div className="cabecera">
        <div><span className="etiqueta">Lunes {fechaCorta(HOY)}</span><h1>Hola, {ATLETA.nombre}</h1></div>
        <span className="pildora z-baja">{CARRERA.nombre} · faltan {faltan} días</span>
      </div>

      <div className="grilla">
        <section className="tarjeta c4">
          <span className="etiqueta">Índice Hybrid-Score</span>
          <Anillo valor={indice(acwr)} acwr={acwr} />
          <p style={{ textAlign: 'center', marginTop: 12 }}><span className={`pildora z-${z}`}>{ZONAS[z].nombre} · ACWR {acwr.toFixed(2).replace('.', ',')}</span></p>
          <p className="suave" style={{ textAlign: 'center', marginTop: 10 }}>{ZONAS[z].texto}</p>
        </section>

        <section className="tarjeta recomendacion c8">
          <span className="etiqueta">Recomendación de hoy</span>
          {recorte > 0 ? (
            <>
              <p className="grande">Bajá la intensidad un {recorte} %</p>
              <p>Tocaba fuerza pesada ({PLANEADA.minutos} min, {PLANEADA.tonelaje!.toLocaleString('es-AR')} kg). Con la semana que hiciste, hoy no conviene pasar de <b className="mono">{maxHoy}</b> puntos de carga: la sesión planeada suma <b className="mono">{planeada}</b>.</p>
            </>
          ) : (
            <>
              <p className="grande">Hacé la sesión tal cual</p>
              <p>La sesión de hoy suma <b className="mono">{planeada}</b> puntos y entrás con margen hasta <b className="mono">{maxHoy}</b>.</p>
            </>
          )}
          <div className="cifras">
            <div className="cifra"><span className="suave">Carga 7 días</span><b>{hoy.aguda}</b><small className="suave">promedio diario</small></div>
            <div className="cifra"><span className="suave">Base 28 días</span><b>{hoy.cronica}</b><small className="suave">promedio diario</small></div>
            <div className="cifra"><span className="suave">Diferencia</span><b>{Math.round((acwr - 1) * 100) > 0 ? '+' : ''}{Math.round((acwr - 1) * 100)} %</b><small className="suave">sobre tu base</small></div>
          </div>
          <p style={{ marginTop: 16 }}><Link to="/carrera">Ver cómo llegás a la carrera →</Link></p>
        </section>

        <section className="tarjeta c7">
          <h3>Fatiga acumulada · últimas 8 semanas</h3>
          <p className="suave" style={{ marginBottom: 12 }}>La franja verde es la zona óptima (0,8 a 1,3).</p>
          <div style={{ height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={ultimas} margin={{ left: -18, right: 8 }}>
                <CartesianGrid stroke="#2a2c34" vertical={false} />
                <ReferenceArea y1={0.8} y2={1.3} fill="#34d399" fillOpacity={0.08} />
                <XAxis dataKey="dia" {...ejes} interval={6} />
                <YAxis domain={[0.6, 1.6]} {...ejes} />
                <Tooltip contentStyle={{ background: '#16171b', border: '1px solid #2a2c34', borderRadius: 12 }} />
                <Line dataKey="acwr" name="ACWR" stroke="#ef1e22" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="tarjeta c5">
          <h3>De dónde viene la carga</h3>
          <p className="suave" style={{ marginBottom: 12 }}>Fuerza contra cardio (WOD + carrera), por semana.</p>
          <div style={{ height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={semanas} margin={{ left: -18, right: 8 }}>
                <CartesianGrid stroke="#2a2c34" vertical={false} />
                <XAxis dataKey="semana" {...ejes} />
                <YAxis {...ejes} />
                <Tooltip contentStyle={{ background: '#16171b', border: '1px solid #2a2c34', borderRadius: 12 }} />
                <Bar dataKey="Fuerza" stackId="a" fill="#ef1e22" radius={[0, 0, 6, 6]} />
                <Bar dataKey="Cardio" stackId="a" fill="#ffd9da" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </>
  );
}
