import { Text, useWindowDimensions, View } from 'react-native';
import { HOY } from '../lib/atleta';
import { sumarDias } from '../lib/carga';
import { coma, useEstado } from '../lib/estado';
import { Barras, Cifra, Pantalla, Tarjeta, Texto, Titulo } from '../ui/base';
import { c, f } from '../ui/tema';

export default function Tendencias() {
  const { dias, sesiones } = useEstado();
  const { width } = useWindowDimensions();
  const ancho = Math.min(width, 430) - 72;
  const semanas = Array.from({ length: 12 }, (_, i) => {
    const desde = sumarDias(HOY, -84 + i * 7), hasta = sumarDias(desde, 6);
    const ds = dias.filter((d) => d.fecha >= desde && d.fecha <= hasta);
    const ss = sesiones.filter((s) => s.fecha >= desde && s.fecha <= hasta);
    return {
      et: `S${i + 1}`,
      fuerza: ds.reduce((a, d) => a + d.fuerza, 0),
      cardio: ds.reduce((a, d) => a + d.cardio, 0),
      ton: ss.reduce((a, s) => a + (s.tonelaje ?? 0), 0),
      km: ss.reduce((a, s) => a + (s.km ?? 0), 0),
    };
  });
  const ult = semanas[11], ant = semanas[10];
  const pct = (a: number, b: number) => `${a >= b ? '+' : ''}${Math.round(((a - b) / Math.max(b, 1)) * 100)} %`;
  const partFuerza = Math.round((semanas.reduce((a, s) => a + s.fuerza, 0) / semanas.reduce((a, s) => a + s.fuerza + s.cardio, 0)) * 100);

  return (
    <Pantalla volver etiqueta="12 semanas" titulo="Tendencias">
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Cifra etiqueta="Tonelaje semana" valor={`${coma(ult.ton / 1000, 1)} t`} nota={`${pct(ult.ton, ant.ton)} vs anterior`} />
        <Cifra etiqueta="Kilómetros" valor={coma(ult.km, 1)} nota={`${pct(ult.km, ant.km)} vs anterior`} />
        <Cifra etiqueta="Fuerza" valor={`${partFuerza} %`} nota="de la carga total" />
      </View>
      <Tarjeta>
        <Titulo>Fuerza contra cardio</Titulo>
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <Text style={{ color: c.acento, fontFamily: f.medio }}>■ Fuerza</Text>
          <Text style={{ color: c.acentoSuave, fontFamily: f.medio }}>■ WOD + carrera</Text>
        </View>
        <Barras ancho={ancho} datos={semanas.map((s) => [[s.fuerza, c.acento], [s.cardio, c.acentoSuave]])} etiquetas={semanas.map((s) => s.et)} />
        <Texto suave>La semana 12 creció por los dos lados a la vez: eso es lo que dispara la alerta.</Texto>
      </Tarjeta>
      <Tarjeta>
        <Titulo>Tonelaje semanal</Titulo>
        <Barras ancho={ancho} alto={140} datos={semanas.map((s) => [[s.ton, c.acento]])} etiquetas={semanas.map((s) => s.et)} />
      </Tarjeta>
      <Tarjeta>
        <Titulo>Kilómetros por semana</Titulo>
        <Barras ancho={ancho} alto={140} datos={semanas.map((s) => [[s.km, c.acentoSuave]])} etiquetas={semanas.map((s) => s.et)} />
      </Tarjeta>
    </Pantalla>
  );
}
