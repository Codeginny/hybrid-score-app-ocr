import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { cargaSesion, NOMBRE_TIPO, trimp } from '../../lib/carga';
import { coma, fechaLarga, useEstado } from '../../lib/estado';
import { Boton, Cifra, Etiqueta, Pantalla, Tarjeta, Texto } from '../../ui/base';
import { c, f } from '../../ui/tema';

export default function DetalleSesion() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { sesiones, atleta, quitar, propias } = useEstado();
  const s = sesiones.find((x) => x.id === id);
  if (!s) return <Pantalla volver titulo="Sesión no encontrada"><Texto suave>Puede que la hayas borrado.</Texto></Pantalla>;
  const base = trimp(s, atleta);
  const total = cargaSesion(s, atleta);
  const reserva = Math.round(((s.fcProm - atleta.fcReposo) / (atleta.fcMax - atleta.fcReposo)) * 100);
  const zonaFc = reserva < 60 ? 'suave' : reserva < 75 ? 'moderada' : reserva < 85 ? 'exigente' : 'muy exigente';
  const esPropia = propias.some((p) => p.id === s.id);

  return (
    <Pantalla volver etiqueta={fechaLarga(s.fecha)} titulo={s.nota ?? NOMBRE_TIPO[s.tipo]}>
      <Tarjeta destacada>
        <Etiqueta>Carga de la sesión</Etiqueta>
        <Text style={{ color: c.texto, fontFamily: f.titular, fontSize: 52 }}>{total} <Text style={{ fontSize: 18 }}>puntos</Text></Text>
        {total !== base && <Texto suave>{base} por el pulso + {total - base} por el tonelaje</Texto>}
      </Tarjeta>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Cifra etiqueta="Duración" valor={`${s.minutos} min`} />
        <Cifra etiqueta="Pulso prom." valor={`${s.fcProm}`} nota="ppm" />
        {s.tonelaje ? <Cifra etiqueta="Tonelaje" valor={`${(s.tonelaje / 1000).toFixed(1).replace('.', ',')} t`} /> : s.km ? <Cifra etiqueta="Distancia" valor={`${coma(s.km, 1)} km`} /> : <Cifra etiqueta="Tipo" valor="WOD" />}
      </View>
      <Tarjeta>
        <Etiqueta>Intensidad</Etiqueta>
        <Texto>Trabajaste al <Text style={{ fontFamily: f.negrita }}>{reserva} %</Text> de tu reserva cardíaca: una sesión {zonaFc}.</Texto>
        <View style={{ height: 10, borderRadius: 5, backgroundColor: c.superficie2, overflow: 'hidden' }}>
          <View style={{ width: `${Math.min(reserva, 100)}%`, height: '100%', backgroundColor: c.acento }} />
        </View>
        <Texto suave style={{ fontSize: 13 }}>La reserva va de tu pulso en reposo ({atleta.fcReposo}) a tu máximo ({atleta.fcMax}).</Texto>
      </Tarjeta>
      {esPropia && <Boton secundario icono="trash" onPress={() => { quitar(s.id); router.back(); }}>Borrar esta sesión</Boton>}
    </Pantalla>
  );
}
