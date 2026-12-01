import { router } from 'expo-router';
import { Text, useWindowDimensions, View } from 'react-native';
import { CARRERA, disposicion, HOY, PLANEADA } from '../../lib/atleta';
import { cargaSesion, indice, NOMBRE_TIPO, recomendacion, ZONAS, zona } from '../../lib/carga';
import { coma, fechaCorta, fechaLarga, useEstado } from '../../lib/estado';
import { Anillo, Boton, Cifra, Etiqueta, Fila, Lineas, Pantalla, Pildora, Tarjeta, Texto, Titulo } from '../../ui/base';
import { c, COLOR_ZONA, f } from '../../ui/tema';


export default function Hoy() {
  const { dias, atleta, checkIn, sesiones } = useEstado();
  const { width } = useWindowDimensions();
  const ancho = Math.min(width, 430) - 36 - 36;
  const hoy = dias[dias.length - 1];
  const acwr = hoy.acwr ?? 1;
  const z = zona(acwr);
  const cargaPlan = cargaSesion(PLANEADA, atleta);
  const rec = recomendacion(dias, cargaPlan);
  const disp = checkIn ? disposicion(checkIn, atleta.fcReposo) : null;
  // si amaneció mal, se suma un recorte extra
  const extra = disp == null ? 0 : disp < 45 ? 15 : disp < 60 ? 5 : 0;
  const recorte = Math.min(100, rec.recorte + extra);
  const hechaHoy = sesiones.some((s) => s.fecha === HOY);
  const faltan = Math.round((Date.parse(CARRERA.fecha) - Date.parse(HOY)) / 86400000);
  const ult = dias.slice(-56);

  return (
    <Pantalla>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Etiqueta>{fechaLarga(HOY)}</Etiqueta>
          <Text style={{ color: c.texto, fontFamily: f.titular, fontSize: 40, textTransform: 'uppercase' }}>Hola, {atleta.nombre}</Text>
        </View>
        <View style={{ backgroundColor: '#60A5FA26', borderRadius: 14, padding: 10, alignItems: 'center' }}>
          <Text style={{ color: c.baja, fontFamily: f.titular, fontSize: 26 }}>{faltan}</Text>
          <Text style={{ color: c.baja, fontFamily: f.medio, fontSize: 10 }}>DÍAS A LA{'\n'}CARRERA</Text>
        </View>
      </View>

      {!checkIn ? (
        <Fila icono="sunny" titulo="¿Cómo amaneciste?" detalle="Check-in de 20 segundos: afina la recomendación" onPress={() => router.push('/checkin')} />
      ) : (
        <Fila icono="sunny" titulo={`Disposición de hoy: ${disp}/100`} detalle={disp! < 45 ? 'Amaneciste cansada: sumo un recorte extra' : disp! < 60 ? 'Algo cansada: ajusto un poco' : 'Amaneciste bien'} onPress={() => router.push('/checkin')} />
      )}

      <Tarjeta>
        <Etiqueta>Índice Hybrid-Score</Etiqueta>
        <Anillo valor={indice(acwr)} color={COLOR_ZONA[z]} />
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Pildora zona={z} texto={`${ZONAS[z].nombre} · ACWR ${coma(acwr)}`} />
          <Texto suave style={{ textAlign: 'center' }}>{ZONAS[z].texto}</Texto>
        </View>
      </Tarjeta>

      <Tarjeta destacada>
        <Etiqueta>Recomendación de hoy</Etiqueta>
        <Text style={{ color: c.texto, fontFamily: f.titular, fontSize: 36, textTransform: 'uppercase', lineHeight: 38 }}>
          {recorte > 0 ? `Bajá la intensidad un ${recorte} %` : 'Hacé la sesión tal cual'}
        </Text>
        <Texto>Tocaba <Text style={{ fontFamily: f.negrita }}>{PLANEADA.nota}</Text>: {PLANEADA.minutos} min y {PLANEADA.tonelaje!.toLocaleString('es-AR')} kg, que suman {cargaPlan} puntos. Hoy te entran hasta {rec.maxHoy}.</Texto>
        {recorte > 0 && <Texto suave>Probá con {Math.round(PLANEADA.minutos * (1 - recorte / 100))} minutos o bajando un {recorte} % los kilos de cada serie.</Texto>}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
          <Cifra etiqueta="Últimos 7 días" valor={String(hoy.aguda)} nota="carga diaria" />
          <Cifra etiqueta="Base 28 días" valor={String(hoy.cronica)} nota="carga diaria" />
          <Cifra etiqueta="Diferencia" valor={`${acwr >= 1 ? '+' : ''}${Math.round((acwr - 1) * 100)} %`} nota="sobre la base" />
        </View>
        {!hechaHoy && <Boton icono="checkmark-circle" onPress={() => router.push({ pathname: '/entrenar', params: { recorte: String(recorte) } })}>Registrar la sesión de hoy</Boton>}
      </Tarjeta>

      <Tarjeta>
        <Titulo>Fatiga acumulada</Titulo>
        <Texto suave>Últimas 8 semanas. La franja verde es la zona óptima (0,8 a 1,3).</Texto>
        <Lineas ancho={ancho} min={0.6} max={1.6} franja={[0.8, 1.3]}
          series={[{ valores: ult.map((d) => d.acwr), color: c.acento }]}
          etiquetas={ult.map((d, i) => (i % 14 === 0 ? fechaCorta(d.fecha) : ''))} />
      </Tarjeta>

      <Fila icono="calendar-outline" titulo="Plan de la semana" detalle="Carga sugerida día por día" onPress={() => router.push('/plan')} />
      <Fila icono="stats-chart" titulo="Tendencias" detalle="Fuerza contra cardio, tonelaje y kilómetros" onPress={() => router.push('/tendencias')} />
      <Texto suave style={{ fontSize: 12 }}>Sesiones de {NOMBRE_TIPO.fuerza.toLowerCase()}, WOD y carrera de la demo: simuladas.</Texto>
    </Pantalla>
  );
}
