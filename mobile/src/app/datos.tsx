import { Text, useWindowDimensions, View } from 'react-native';
import datos from '../data/dataset.json';
import { Barras, Cifra, Pantalla, Tarjeta, Texto, Titulo } from '../ui/base';
import { c, f } from '../ui/tema';

const TIPO: Record<string, string> = { Strength: 'Fuerza', HIIT: 'HIIT', Cardio: 'Cardio', Yoga: 'Yoga' };

export default function Datos() {
  const { width } = useWindowDimensions();
  const ancho = Math.min(width, 430) - 72;
  const { calidad, porTipo, porNivel, histograma } = datos;
  return (
    <Pantalla volver etiqueta={datos.fuente} titulo={`${calidad.filas} sesiones reales`}>
      <Tarjeta>
        <Titulo>Calidad del dato</Titulo>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Cifra etiqueta="Nulos" valor={String(calidad.nulos)} />
          <Cifra etiqueta="Duplicados" valor={String(calidad.duplicados)} />
          <Cifra etiqueta="Fechas" valor={calidad.sinFechas ? 'No' : 'Sí'} />
        </View>
        <Tarjeta destacada style={{ padding: 14 }}>
          <Text style={{ color: c.texto, fontFamily: f.titular2, fontSize: 18 }}>YOGA Y HIIT CON EL MISMO PULSO</Text>
          <Texto>El pulso promedio de los cuatro tipos va de 143,3 a 144,3 ppm: apenas {String(calidad.rangoFcPorTipo).replace('.', ',')} de diferencia. En la vida real un HIIT exige mucho más que una clase de yoga.</Texto>
          <Texto suave>Decisión: no uso el tipo de sesión para estimar intensidad. La carga sale del pulso y la duración de cada sesión. Y como no hay fechas, el dataset sirve para los rangos de referencia; el historial de la demo es simulado.</Texto>
        </Tarjeta>
      </Tarjeta>
      <Tarjeta>
        <Titulo>Carga por tipo</Titulo>
        <Texto suave>TRIMP promedio por sesión: casi no cambia.</Texto>
        <Barras ancho={ancho} datos={porTipo.map((t) => [[t.trimp, c.acento]])} etiquetas={porTipo.map((t) => `${TIPO[t.tipo]} ${t.trimp}`)} />
      </Tarjeta>
      <Tarjeta>
        <Titulo>Carga por experiencia</Titulo>
        <Texto suave>Acá sí hay señal: los avanzados entrenan más tiempo y acumulan casi el doble.</Texto>
        <Barras ancho={ancho} datos={porNivel.map((n) => [[n.trimp, c.acentoSuave]])} etiquetas={porNivel.map((n) => `${['Inicial', 'Intermedio', 'Avanzado'][n.nivel - 1]} ${n.trimp}`)} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {porNivel.map((n) => <Cifra key={n.nivel} etiqueta={['Inicial', 'Intermedio', 'Avanzado'][n.nivel - 1]} valor={`${String(n.frecuencia).replace('.', ',')}`} nota="días por semana" />)}
        </View>
      </Tarjeta>
      <Tarjeta>
        <Titulo>Cómo se reparte la carga</Titulo>
        <Texto suave>Sesiones por rango de TRIMP.</Texto>
        <Barras ancho={ancho} datos={histograma.map((h) => [[h.n, c.acento]])} etiquetas={histograma.map((h, i) => (i % 2 ? '' : h.rango.split('–')[0]))} />
      </Tarjeta>
    </Pantalla>
  );
}
