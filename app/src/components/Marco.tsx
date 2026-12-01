import { NavLink, Link, Outlet } from 'react-router-dom';
import { ATLETA } from '../lib/atleta';

export default function Marco() {
  return (
    <div className="app">
      <header className="barra">
        <Link to="/" className="marca"><img src="/logo.svg" alt="" /><b>Hybrid<span>-Score</span></b><small className="cliente">para ATUK OCR Running</small></Link>
        <div className="usuario"><span>Atleta demo · {ATLETA.nombre}</span><span className="avatar" aria-hidden="true">{ATLETA.nombre[0]}</span></div>
      </header>
      <Outlet />
      <nav className="nav" aria-label="Secciones">
        <NavLink to="/hoy">Hoy</NavLink>
        <NavLink to="/registrar">Registrar</NavLink>
        <NavLink to="/carrera">Carrera</NavLink>
        <NavLink to="/datos">Datos</NavLink>
        <NavLink to="/metodo">Método</NavLink>
      </nav>
    </div>
  );
}
