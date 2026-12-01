import { useMemo, useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { CARRERA, HOY, SEMANA_TIPO } from '../../lib/atleta';
import { serie, sumarDias, type Sesion } from '../../lib/carga';
import { coma, fechaCorta, fechaLarga, useEstado } from '../../lib/estado';
import { Etiqueta, Fila, Lineas, Pantalla, Tarjeta, Texto, Titulo } from '../../ui/base';
import { c, f } from '../../ui/tema';

const PLANES = {
  igual: { nombre: 'Seguir como esta semana', factor: 1.4, color: c.riesgo },
  plan: { nombre: 'Plan normal', factor: 1.1, color: c.alerta },
  taper: { nombre: 'Descarga (taper)', factor: 0.85, color: c.optima },
} as const;
type Plan = keyof typeof PLANES;

// para competir se busca llegar descansada: un ACWR un poco bajo es bueno
const llegada = (a: number) => a < 0.6 ? { txt: 'Desentrenada: bajaste de más', col: c.baja } : a <= 0.95 ? { txt: 'Llegás fresca para competir', col: c.optima } : a <= 1.2 ? { txt: 'Llegás con algo de carga', col: c.alerta } : { txt: 'Llegás cansada', col: c.riesgo };

export default function Carrera() {
  const { sesiones, atleta } = useEstado();
  const { width } = useWindowDimensions();
  const ancho = Math.min(width, 430) - 72;
  const [plan, setPlan] = useState<Plan>('taper');
  const faltan = Math.round((Date.parse(CARRERA.fecha) - Date.parse(HOY)) / 86400000);

  const proy = useMemo(() => Object.fromEntries((Object.keys(PLANES) as Plan[]).map((p) => {
    const futuras: Sesion[] = [];
    for (let d = 1; sumarDias(HOY, d) < CARRERA.fecha; d++) {
      const s = SEMANA_TIPO[d % 7];
      if (s) futuras.push({ id: `f${d}`, fecha: sumarDias(HOY, d), tipo: s.tipo, minutos: Math.round(s.minutos * PLANES[p].factor), fcProm: s.fc, tonelaje: s.ton });
    }
    return [p, serie([...sesiones, ...futuras], atleta, sumarDias(HOY, -84), CARRERA.fecha).slice(-28)];
  })) as Record<Plan, ReturnType<typeof serie>>, [sesiones, atleta]);

  const final = proy[plan][proy[plan].length - 1].acwr!;
  const ll = llegada(final);

  return (
    <Pantalla etiqueta={CARRERA.nombre} titulo={`Faltan ${faltan} días`}>
      <Texto suave>{fechaLarga(CARRERA.fecha)} · {CARRERA.lugar}</Texto>
      <Tarjeta>
        <Etiqueta>¿Cómo encarás las próximas 2 semanas?</Etiqueta>
        {(Object.keys(PLANES) as Plan[]).map((p) => {
          const a = proy[p][proy[p].length - 1].acwr!;
          return (
            <Pressable key={p} accessibilityRole="radio" accessibilityState={{ checked: p === plan }} onPress={() => setPlan(p)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: p === plan ? c.acento : c.borde, backgroundColor: p === plan ? '#EF1E221A' : c.superficie2 }}>
              <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: PLANES[p].color }} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.texto, fontFamily: f.medio }}>{PLANES[p].nombre}</Text>
                <Text style={{ color: c.suave, fontFamily: f.texto, fontSize: 12 }}>{Math.round(PLANES[p].factor * 100)} % del volumen habitual</Text>
              </View>
              <Text style={{ color: c.texto, fontFamily: f.titular2, fontSize: 18 }}>{coma(a)}</Text>
            </Pressable>
          );
        })}
      </Tarjeta>

      <Tarjeta destacada>
        <Etiqueta>El día de la carrera</Etiqueta>
        <Text style={{ color: c.texto, fontFamily: f.titular, fontSize: 44 }}>ACWR {coma(final)}</Text>
        <View style={{ alignSelf: 'flex-start', backgroundColor: ll.col + '26', borderRadius: 999, paddingVertical: 5, paddingHorizontal: 12 }}>
          <Text style={{ color: ll.col, fontFamily: f.medio }}>{ll.txt}</Text>
        </View>
        <Texto suave>Para competir conviene llegar entre 0,6 y 0,95: descansada pero sin perder lo construido.</Texto>
      </Tarjeta>

      <Tarjeta>
        <Titulo>Proyección hasta la largada</Titulo>
        <Texto suave>Los tres planes juntos. El tuyo, más grueso.</Texto>
        <Lineas ancho={ancho} min={0.4} max={1.6} franja={[0.6, 0.95]}
          series={(Object.keys(PLANES) as Plan[]).map((p) => ({ valores: proy[p].map((d) => d.acwr), color: PLANES[p].color, grosor: p === plan ? 4 : 1.5 }))}
          etiquetas={proy.taper.map((d, i) => (i % 9 === 0 || i === 27 ? fechaCorta(d.fecha) : ''))} />
      </Tarjeta>

      <Titulo>Antes de largar</Titulo>
      <Fila icono="bed" titulo="Dormí 8 horas las dos noches previas" detalle="El sueño pesa más que cualquier sesión extra" />
      <Fila icono="water" titulo="Hidratación desde 48 h antes" detalle="Sumá sal si la carrera pasa de una hora" />
      <Fila icono="hand-left" titulo="Agarre: nada de fuerza pesada 3 días antes" detalle="Los obstáculos de colgarse piden antebrazos frescos" />
    </Pantalla>
  );
}
