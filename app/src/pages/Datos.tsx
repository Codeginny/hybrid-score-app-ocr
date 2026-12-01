import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts';
import datos from '../data/dataset.json';

const ejes = { stroke: '#9a9caa', fontSize: 12 };
const caja = { background: '#16171b', border: '1px solid #2a2c34', borderRadius: 12 };
const TIPO: Record<string, string> = { Strength: 'Fuerza', HIIT: 'HIIT', Cardio: 'Cardio', Yoga: 'Yoga' };

export default function Datos() {
  const { calidad, porTipo, porNivel, histograma, dispersion } = datos;
  return (
    <>
      <div className="cabecera">
        <div><span className="etiqueta">Dataset real · {datos.fuente}</span><h1>Lo que dicen {calidad.filas} sesiones reales</h1></div>
      </div>
      <div className="grilla">
        <section className="tarjeta c12">
          <h3>Calidad del dato</h3>
          <div className="cifras" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <div className="cifra"><span className="suave">Filas</span><b>{calidad.filas}</b></div>
            <div className="cifra"><span className="suave">Nulos y duplicados</span><b>{calidad.nulos} · {calidad.duplicados}</b></div>
            <div className="cifra"><span className="suave">Diferencia de FC entre tipos</span><b>{calidad.rangoFcPorTipo} ppm</b></div>
            <div className="cifra"><span className="suave">Fechas por sesión</span><b>{calidad.sinFechas ? 'No tiene' : 'Sí'}</b></div>
          </div>
          <p className="aviso" style={{ marginTop: 16 }}>El dataset está limpio, pero el pulso promedio de Yoga, HIIT, Cardio y Fuerza es casi idéntico (143 a 144 ppm). En la vida real un HIIT exige mucho más que una clase de yoga, así que <b>no uso el tipo de sesión para estimar intensidad</b>: la carga sale del pulso y la duración de cada sesión. Y como no tiene fechas, sirve para los rangos de referencia, no para medir fatiga en el tiempo: por eso el historial de la atleta es simulado.</p>
        </section>

        <section className="tarjeta c6">
          <h3>Carga media por tipo de sesión</h3>
          <p className="suave" style={{ marginBottom: 12 }}>TRIMP promedio: las diferencias son chicas.</p>
          <div style={{ height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={porTipo.map((t) => ({ ...t, tipo: TIPO[t.tipo] }))} margin={{ left: -18 }}>
                <CartesianGrid stroke="#2a2c34" vertical={false} />
                <XAxis dataKey="tipo" {...ejes} /><YAxis {...ejes} />
                <Tooltip contentStyle={caja} />
                <Bar dataKey="trimp" name="TRIMP" fill="#ef1e22" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="tarjeta c6">
          <h3>Carga media por nivel de experiencia</h3>
          <p className="suave" style={{ marginBottom: 12 }}>Acá sí hay señal: los avanzados entrenan más tiempo y acumulan casi el doble.</p>
          <div style={{ height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={porNivel.map((n) => ({ ...n, nivel: ['Inicial', 'Intermedio', 'Avanzado'][n.nivel - 1] }))} margin={{ left: -18 }}>
                <CartesianGrid stroke="#2a2c34" vertical={false} />
                <XAxis dataKey="nivel" {...ejes} /><YAxis {...ejes} />
                <Tooltip contentStyle={caja} />
                <Bar dataKey="trimp" name="TRIMP" fill="#ffd9da" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="tarjeta c7">
          <h3>Duración contra carga</h3>
          <p className="suave" style={{ marginBottom: 12 }}>Cada punto es una sesión (muestra de 1 cada 3).</p>
          <div style={{ height: 260 }}>
            <ResponsiveContainer>
              <ScatterChart margin={{ left: -18 }}>
                <CartesianGrid stroke="#2a2c34" />
                <XAxis dataKey="minutos" name="Minutos" {...ejes} /><YAxis dataKey="trimp" name="TRIMP" {...ejes} />
                <Tooltip contentStyle={caja} />
                <Scatter data={dispersion} fill="#ef1e22" fillOpacity={0.55} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="tarjeta c5">
          <h3>Cómo se reparte la carga</h3>
          <p className="suave" style={{ marginBottom: 12 }}>Sesiones por rango de TRIMP.</p>
          <div style={{ height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={histograma} margin={{ left: -18 }}>
                <CartesianGrid stroke="#2a2c34" vertical={false} />
                <XAxis dataKey="rango" {...ejes} interval={1} /><YAxis {...ejes} />
                <Tooltip contentStyle={caja} />
                <Bar dataKey="n" name="Sesiones" fill="#ef1e22" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </>
  );
}
