import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { HOY } from '../../lib/atleta';
import { cargaSesion, NOMBRE_TIPO, sumarDias, zona, type Tipo } from '../../lib/carga';
import { coma, fechaCorta, useEstado } from '../../lib/estado';
import { Fila, Pantalla, Pildora, Tarjeta, Texto } from '../../ui/base';
import { c, f } from '../../ui/tema';

const ICONO = { fuerza: 'barbell', wod: 'flame', carrera: 'walk' } as const;

export default function Historial() {
  const { sesiones, atleta, dias } = useEstado();
  const [filtro, setFiltro] = useState<Tipo | 'todas'>('todas');
  const visibles = sesiones.filter((s) => filtro === 'todas' || s.tipo === filtro).slice().reverse();

  // agrupadas por semana (lunes a domingo), de la más nueva a la más vieja
  const semanas: { desde: string; sesiones: typeof visibles }[] = [];
  for (const s of visibles) {
    const lunes = sumarDias(s.fecha, -((new Date(s.fecha + 'T12:00').getDay() + 6) % 7));
    const g = semanas.find((x) => x.desde === lunes) ?? (semanas.push({ desde: lunes, sesiones: [] }), semanas[semanas.length - 1]);
    g.sesiones.push(s);
  }

  return (
    <Pantalla etiqueta={`${sesiones.length} sesiones · 12 semanas`} titulo="Historial">
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {(['todas', 'fuerza', 'wod', 'carrera'] as const).map((t) => (
          <Pressable key={t} accessibilityRole="button" accessibilityState={{ selected: filtro === t }} onPress={() => setFiltro(t)}
            style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: filtro === t ? c.acento : c.superficie }}>
            <Text style={{ color: filtro === t ? '#fff' : c.suave, fontFamily: f.medio }}>{t === 'todas' ? 'Todas' : NOMBRE_TIPO[t]}</Text>
          </Pressable>
        ))}
      </View>
      {semanas.map((sem) => {
        const fin = sumarDias(sem.desde, 6) > HOY ? HOY : sumarDias(sem.desde, 6);
        const acwr = dias.find((d) => d.fecha === fin)?.acwr;
        const total = sem.sesiones.reduce((a, s) => a + cargaSesion(s, atleta), 0);
        return (
          <Tarjeta key={sem.desde}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={{ color: c.texto, fontFamily: f.titular2, fontSize: 18 }}>SEMANA DEL {fechaCorta(sem.desde).toUpperCase()}</Text>
                <Texto suave style={{ fontSize: 13 }}>{total} puntos de carga</Texto>
              </View>
              {acwr != null && <Pildora zona={zona(acwr)} texto={`ACWR ${coma(acwr)}`} />}
            </View>
            {sem.sesiones.map((s) => (
              <Fila key={s.id} icono={ICONO[s.tipo]} titulo={s.nota ?? NOMBRE_TIPO[s.tipo]}
                detalle={`${fechaCorta(s.fecha)} · ${s.minutos} min · ${s.fcProm} ppm${s.tonelaje ? ` · ${s.tonelaje.toLocaleString('es-AR')} kg` : ''}${s.km ? ` · ${coma(s.km, 1)} km` : ''}`}
                derecha={<Text style={{ color: c.texto, fontFamily: f.titular2, fontSize: 18 }}>{cargaSesion(s, atleta)}</Text>}
                onPress={() => router.push({ pathname: '/sesion/[id]', params: { id: s.id } })} />
            ))}
          </Tarjeta>
        );
      })}
    </Pantalla>
  );
}
