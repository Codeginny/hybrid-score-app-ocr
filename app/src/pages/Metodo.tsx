export default function Metodo() {
  return (
    <>
      <div className="cabecera"><div><span className="etiqueta">Transparencia</span><h1>Cómo se calcula</h1></div></div>
      <div className="grilla">
        <section className="tarjeta c6">
          <h3>1 · Carga de cada sesión (TRIMP)</h3>
          <p className="suave" style={{ margin: '6px 0 12px' }}>El impulso de entrenamiento de Banister mide cuánto trabajó el corazón: minutos por la fracción de la reserva cardíaca, con un peso que crece cuando la intensidad es alta.</p>
          <div className="formula">reserva = (FC prom − FC reposo) / (FC máx − FC reposo)<br />TRIMP = minutos × reserva × 0,86 × e^(1,67 × reserva)</div>
          <p className="suave" style={{ marginTop: 10 }}>En hombres los coeficientes son 0,64 y 1,92.</p>
        </section>
        <section className="tarjeta c6">
          <h3>2 · Corrección para la fuerza</h3>
          <p className="suave" style={{ margin: '6px 0 12px' }}>En una sentadilla pesada el pulso no sube tanto como el esfuerzo real. Por eso el tonelaje suma carga, con un tope para que una sesión no domine todo.</p>
          <div className="formula">carga = TRIMP × (1 + min(tonelaje / 40.000, 0,6))</div>
        </section>
        <section className="tarjeta c6">
          <h3>3 · Fatiga acumulada (ACWR)</h3>
          <p className="suave" style={{ margin: '6px 0 12px' }}>Compara lo que hiciste esta semana con tu base de las últimas cuatro. Se necesitan 28 días de historia para mostrarlo.</p>
          <div className="formula">ACWR = carga media 7 días / carga media 28 días</div>
          <table style={{ marginTop: 12 }}>
            <tbody>
              <tr><td><span className="pildora z-baja">Carga baja</span></td><td>menos de 0,8</td></tr>
              <tr><td><span className="pildora z-optima">Zona óptima</span></td><td>0,8 a 1,3</td></tr>
              <tr><td><span className="pildora z-alerta">Precaución</span></td><td>1,3 a 1,5</td></tr>
              <tr><td><span className="pildora z-riesgo">Riesgo alto</span></td><td>más de 1,5</td></tr>
            </tbody>
          </table>
        </section>
        <section className="tarjeta c6">
          <h3>4 · La recomendación del día</h3>
          <p className="suave" style={{ margin: '6px 0 12px' }}>Calcula cuánta carga entra hoy sin que la semana pase de 1,3 veces la base, y lo traduce a un porcentaje fácil de aplicar.</p>
          <div className="formula">máximo hoy = 1,3 × base × 7 − carga de los últimos 6 días<br />recorte = 1 − máximo hoy / carga planeada</div>
          <p className="aviso" style={{ marginTop: 14 }}>Es una herramienta de apoyo, no un diagnóstico médico. Los umbrales del ACWR son una referencia de la literatura deportiva y conviene ajustarlos con el entrenador.</p>
        </section>
      </div>
    </>
  );
}
