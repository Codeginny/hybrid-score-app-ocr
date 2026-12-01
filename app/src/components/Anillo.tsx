import { zona } from '../lib/carga';

const COLOR = { baja: 'var(--baja)', optima: 'var(--optima)', alerta: 'var(--alerta)', riesgo: 'var(--riesgo)' };

export default function Anillo({ valor, acwr }: { valor: number; acwr: number }) {
  const r = 92, c = 2 * Math.PI * r;
  return (
    <div className="anillo" role="img" aria-label={`Índice Hybrid-Score ${valor} sobre 100`}>
      <svg width="210" height="210" viewBox="0 0 210 210">
        <circle cx="105" cy="105" r={r} fill="none" stroke="var(--superficie-2)" strokeWidth="16" />
        <circle cx="105" cy="105" r={r} fill="none" stroke={COLOR[zona(acwr)]} strokeWidth="16" strokeLinecap="round" strokeDasharray={`${(c * valor) / 100} ${c}`} />
      </svg>
      <div className="valor"><b>{valor}</b><span className="suave">de 100</span></div>
    </div>
  );
}
