import { Link } from 'react-router-dom';
import Anillo from '../components/Anillo';

export default function Bienvenida() {
  return (
    <div className="app">
      <header className="barra">
        <span className="marca"><img src="/logo.svg" alt="" /><b>Hybrid<span>-Score</span></b><small className="cliente">para ATUK OCR Running</small></span>
        <Link to="/hoy" className="boton secundario">Entrar como atleta demo</Link>
      </header>

      <section className="hero">
        <div>
          <span className="etiqueta">Para la comunidad ATUK OCR Running · fuerza, WODs y carrera</span>
          <h1>Entrená fuerte. <em>Llegá entero</em> a la carrera.</h1>
          <p className="lead">Tu app de pesas no sabe que el miércoles hiciste un WOD y el domingo corrés 10 km con obstáculos. Hybrid-Score junta todo en una sola carga y te dice, cada mañana, si hoy conviene apretar o aflojar.</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/hoy" className="boton">Probar la demo</Link>
            <Link to="/metodo" className="boton secundario">Cómo se calcula</Link>
          </div>
        </div>
        <div className="ilustracion" aria-hidden="true">
          <span className="etiqueta">Hoy</span>
          <Anillo valor={64} acwr={1.31} />
          <p style={{ textAlign: 'center', marginTop: 10 }}><span className="pildora z-alerta">Precaución · ACWR 1,31</span></p>
          <p className="suave" style={{ textAlign: 'center', marginTop: 12 }}>Bajá la intensidad de la sesión de hoy</p>
        </div>
      </section>

      <section className="pasos">
        <div className="tarjeta paso"><div className="num">01</div><h3>Qué es</h3><p className="suave">Un tablero que suma la carga de fuerza, WODs y carrera con una misma unidad (TRIMP) y la compara con tu base de las últimas 4 semanas.</p></div>
        <div className="tarjeta paso"><div className="num">02</div><h3>Para quién</h3><p className="suave">Personas que combinan gimnasio, entrenamiento funcional y running u OCR, y quieren llegar a una competencia sin sobreentrenarse.</p></div>
        <div className="tarjeta paso"><div className="num">03</div><h3>Cómo se usa</h3><p className="suave">Registrás cada sesión con duración y frecuencia cardíaca (y kilos si es fuerza). La app te da el índice del día y cuánto bajar si te pasaste.</p></div>
      </section>
      <p className="aviso" style={{ marginTop: 24 }}>La atleta de la demo es ficticia y su historial está simulado. Los rangos de frecuencia cardíaca y el análisis de la pestaña Datos salen de un dataset público real de 973 sesiones de gimnasio.</p>
    </div>
  );
}
