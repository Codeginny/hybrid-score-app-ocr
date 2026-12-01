import { useState } from 'react';
import { ATLETA, HOY } from '../lib/atleta';
import { cargaSesion, NOMBRE_TIPO, type Sesion, type Tipo } from '../lib/carga';
import { useEstado } from '../lib/estado';

export default function Registrar() {
  const { agregar, quitar, propias } = useEstado();
  const [tipo, setTipo] = useState<Tipo>('wod');
  const [minutos, setMinutos] = useState(45);
  const [fcProm, setFc] = useState(150);
  const [extra, setExtra] = useState(0);
  const [fecha, setFecha] = useState(HOY);
  const [ok, setOk] = useState('');

  const borrador: Sesion = { id: '', fecha, tipo, minutos, fcProm, tonelaje: tipo === 'fuerza' ? extra : undefined, km: tipo === 'carrera' ? extra : undefined };
  const carga = cargaSesion(borrador, ATLETA);
  const fcFueraDeRango = fcProm < ATLETA.fcReposo || fcProm > ATLETA.fcMax;

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (fcFueraDeRango || minutos <= 0) return;
    agregar({ ...borrador, id: crypto.randomUUID() });
    setOk(`Listo: sumaste ${carga} puntos de carga el ${fecha.split('-').reverse().join('/')}.`);
  };

  return (
    <>
      <div className="cabecera"><div><span className="etiqueta">Nueva sesión</span><h1>Registrar entrenamiento</h1></div></div>
      <div className="grilla">
        <form className="tarjeta c7" onSubmit={guardar}>
          <div className="campo">
            <label id="tipo">Tipo de sesión</label>
            <div className="tipos" role="group" aria-labelledby="tipo">
              {(['fuerza', 'wod', 'carrera'] as Tipo[]).map((t) => (
                <button type="button" key={t} aria-pressed={tipo === t} onClick={() => { setTipo(t); setExtra(t === 'fuerza' ? 9000 : t === 'carrera' ? 8 : 0); }}>{NOMBRE_TIPO[t]}</button>
              ))}
            </div>
          </div>
          <div className="campo"><label htmlFor="fecha">Fecha</label><input id="fecha" type="date" value={fecha} max={HOY} onChange={(e) => setFecha(e.target.value)} /></div>
          <div className="campo"><label htmlFor="min">Duración (minutos)</label><input id="min" type="number" min={5} max={300} value={minutos} onChange={(e) => setMinutos(+e.target.value)} /></div>
          <div className="campo">
            <label htmlFor="fc">Frecuencia cardíaca promedio</label>
            <input id="fc" type="number" value={fcProm} onChange={(e) => setFc(+e.target.value)} aria-invalid={fcFueraDeRango} aria-describedby="fc-ayuda" />
            <small id="fc-ayuda">{fcFueraDeRango ? `Revisá el número: tiene que estar entre tu reposo (${ATLETA.fcReposo}) y tu máxima (${ATLETA.fcMax}).` : 'La ves en el reloj al terminar la sesión.'}</small>
          </div>
          {tipo !== 'wod' && (
            <div className="campo">
              <label htmlFor="extra">{tipo === 'fuerza' ? 'Tonelaje total (kg)' : 'Distancia (km)'}</label>
              <input id="extra" type="number" step={tipo === 'fuerza' ? 100 : 0.1} value={extra} onChange={(e) => setExtra(+e.target.value)} />
              <small>{tipo === 'fuerza' ? 'Series × repeticiones × kilos, sumado. El pulso subestima la fuerza pesada: el tonelaje lo corrige.' : 'Solo para tu registro: la carga se calcula con el pulso.'}</small>
            </div>
          )}
          <button className="boton" type="submit" disabled={fcFueraDeRango}>Guardar sesión</button>
          {ok && <p role="status" style={{ marginTop: 12, color: 'var(--optima)' }}>{ok}</p>}
        </form>

        <aside className="c5" style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
          <section className="tarjeta recomendacion">
            <span className="etiqueta">Esta sesión suma</span>
            <p className="grande mono">{carga} <small style={{ fontSize: 18 }}>puntos</small></p>
            <p className="suave">Se calcula al instante con tu frecuencia de reposo ({ATLETA.fcReposo}) y máxima ({ATLETA.fcMax}).</p>
          </section>
          <section className="tarjeta">
            <h3>Cargadas en este navegador</h3>
            {propias.length === 0 ? <p className="suave">Todavía no cargaste sesiones: la demo usa el historial simulado.</p> : (
              <ul className="lista" style={{ marginTop: 10 }}>
                {propias.map((s) => (
                  <li key={s.id}><span>{s.fecha.split('-').reverse().join('/')} · {NOMBRE_TIPO[s.tipo]}</span><span><b className="mono">{cargaSesion(s, ATLETA)}</b> <button className="boton secundario" style={{ padding: '4px 10px' }} onClick={() => quitar(s.id)} aria-label="Borrar sesión">×</button></span></li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
