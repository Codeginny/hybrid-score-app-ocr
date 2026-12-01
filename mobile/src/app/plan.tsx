import { Text, View } from 'react-native';
import { HOY, PLANEADA, SEMANA_TIPO } from '../lib/atleta';
import { cargaSesion, recomendacion, sumarDias, type Sesion } from '../lib/carga';
import { useEstado } from '../lib/estado';
import { Pantalla, Tarjeta, Texto } from '../ui/base';
import { c, f } from '../ui/tema';

const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export default function PlanSemana() {
  const { dias, atleta } = useEstado();
  const hoy = dias[dias.length - 1];
  // presupuesto semanal: que la semana termine en 1,1 × la base (dentro de la zona óptima)
  const presupuesto = Math.round(hoy.cronica * 7 * 1.1);
  // hoy va la sesión planeada con el recorte de la pantalla Hoy; el resto, la semana tipo
  const { recorte } = recomendacion(dias, cargaSesion(PLANEADA, atleta));
  const f0 = 1 - recorte / 100;
  const planeadas = SEMANA_TIPO.map((p, i) => i === 0
    ? { ...PLANEADA, minutos: Math.round(PLANEADA.minutos * f0), tonelaje: Math.round((PLANEADA.tonelaje! * f0) / 100) * 100 }
    : p && ({ id: `p${i}`, fecha: sumarDias(HOY, i), tipo: p.tipo, minutos: p.minutos, fcProm: p.fc, tonelaje: p.ton, nota: p.nombre } as Sesion));
  const total = planeadas.reduce((a, s) => a + (s ? cargaSesion(s, atleta) : 0), 0);

  return (
    <Pantalla volver etiqueta="Semana del 30 de noviembre" titulo="Plan de la semana">
      <Tarjeta destacada>
        <Texto>Tu base es de <Text style={{ fontFamily: f.negrita }}>{hoy.cronica}</Text> puntos por día. Para quedar en la zona óptima, esta semana no conviene pasar de <Text style={{ fontFamily: f.negrita }}>{presupuesto}</Text> puntos en total.</Texto>
        <Texto suave>Hoy va con el recorte del {recorte} % que te recomendé. Con eso, la semana suma {total} puntos y entra en el presupuesto con {presupuesto - total} de margen.</Texto>
      </Tarjeta>
      {planeadas.map((s, i) => {
        const carga = s ? cargaSesion(s, atleta) : 0;
        return (
          <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <View style={{ width: 52, alignItems: 'center' }}>
              <Text style={{ color: i === 0 ? c.acento : c.suave, fontFamily: f.medio, fontSize: 12 }}>{DIAS[i].toUpperCase()}</Text>
              <Text style={{ color: c.texto, fontFamily: f.titular2, fontSize: 22 }}>{new Date(sumarDias(HOY, i) + 'T12:00').getDate()}</Text>
            </View>
            <Tarjeta style={{ flex: 1, padding: 14, gap: 4, borderColor: i === 0 ? c.acento : c.borde }}>
              {s ? (
                <>
                  <Text style={{ color: c.texto, fontFamily: f.medio }}>{s.nota}</Text>
                  <Texto suave style={{ fontSize: 13 }}>{s.minutos} min{s.tonelaje ? ` · ${s.tonelaje.toLocaleString('es-AR')} kg` : ''} · {carga} puntos</Texto>
                  <View style={{ height: 6, borderRadius: 3, backgroundColor: c.superficie2 }}><View style={{ width: `${Math.min(100, (carga / 250) * 100)}%`, height: 6, borderRadius: 3, backgroundColor: c.acento }} /></View>
                </>
              ) : <Text style={{ color: c.suave, fontFamily: f.medio }}>Descanso</Text>}
            </Tarjeta>
          </View>
        );
      })}
    </Pantalla>
  );
}
