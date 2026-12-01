import { Text, View } from 'react-native';
import { Pantalla, Pildora, Tarjeta, Texto, Titulo } from '../ui/base';
import { c } from '../ui/tema';

const Formula = ({ children }: { children: string }) => (
  <View style={{ backgroundColor: c.superficie2, borderRadius: 14, padding: 14 }}>
    <Text style={{ color: c.acentoSuave, fontFamily: 'monospace', fontSize: 13, lineHeight: 20 }}>{children}</Text>
  </View>
);

export default function Metodo() {
  return (
    <Pantalla volver etiqueta="Transparencia" titulo="Cómo se calcula">
      <Tarjeta>
        <Titulo>1 · Carga de cada sesión</Titulo>
        <Texto suave>El TRIMP de Banister mide cuánto trabajó el corazón: minutos por la fracción de la reserva cardíaca, con más peso cuando la intensidad es alta.</Texto>
        <Formula>{'reserva = (FC prom − FC reposo) / (FC máx − FC reposo)\nTRIMP = min × reserva × 0,86 × e^(1,67 × reserva)'}</Formula>
        <Texto suave style={{ fontSize: 13 }}>En hombres, 0,64 y 1,92.</Texto>
      </Tarjeta>
      <Tarjeta>
        <Titulo>2 · Corrección para la fuerza</Titulo>
        <Texto suave>En una sentadilla pesada el pulso no sube tanto como el esfuerzo real: el tonelaje suma carga, con un tope.</Texto>
        <Formula>{'carga = TRIMP × (1 + mín(kg / 40.000; 0,6))'}</Formula>
      </Tarjeta>
      <Tarjeta>
        <Titulo>3 · Fatiga acumulada (ACWR)</Titulo>
        <Formula>{'ACWR = carga media 7 días / carga media 28 días'}</Formula>
        <View style={{ gap: 8 }}>
          <Pildora zona="baja" texto="Carga baja · menos de 0,8" />
          <Pildora zona="optima" texto="Zona óptima · 0,8 a 1,3" />
          <Pildora zona="alerta" texto="Precaución · 1,3 a 1,5" />
          <Pildora zona="riesgo" texto="Riesgo alto · más de 1,5" />
        </View>
      </Tarjeta>
      <Tarjeta>
        <Titulo>4 · Recomendación del día</Titulo>
        <Formula>{'máximo hoy = 1,3 × base × 7 − carga de los últimos 6 días\nrecorte = 1 − máximo hoy / carga planeada'}</Formula>
        <Texto suave>Si el check-in da una disposición menor a 45, se suma un 15 % de recorte; entre 45 y 60, un 5 %.</Texto>
      </Tarjeta>
      <Tarjeta>
        <Titulo>5 · Disposición matinal</Titulo>
        <Formula>{'sueño (30) + sensaciones (45) + pulso en reposo (25)'}</Formula>
        <Texto suave>El pulso resta si amanece más alto que el de siempre: 10 pulsaciones de más llevan esa parte a cero.</Texto>
      </Tarjeta>
      <Texto suave style={{ fontSize: 12 }}>Es una herramienta de apoyo, no un diagnóstico médico. Los umbrales del ACWR son una referencia de la literatura deportiva y conviene ajustarlos con el entrenador.</Texto>
    </Pantalla>
  );
}
