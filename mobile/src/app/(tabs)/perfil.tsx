import { router } from 'expo-router';
import { Text, TextInput, View } from 'react-native';
import { useEstado } from '../../lib/estado';
import { Boton, Etiqueta, Fila, Pantalla, Tarjeta, Texto } from '../../ui/base';
import { c, f } from '../../ui/tema';

const campo = { backgroundColor: c.superficie2, borderRadius: 14, borderWidth: 1, borderColor: c.borde, color: c.texto, padding: 12, fontFamily: f.texto, fontSize: 15, textAlign: 'center' } as const;

export default function Perfil() {
  const { atleta, actualizarAtleta, sesiones } = useEstado();
  return (
    <Pantalla etiqueta="Atleta ATUK OCR Running" titulo="Perfil">
      <Tarjeta style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: c.acento, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontFamily: f.titular, fontSize: 30 }}>{atleta.nombre[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.texto, fontFamily: f.titular2, fontSize: 24 }}>{atleta.nombre.toUpperCase()}</Text>
          <Texto suave>OCR 10 km · nivel intermedio · {sesiones.length} sesiones</Texto>
        </View>
      </Tarjeta>
      <Tarjeta>
        <Etiqueta>Tus pulsaciones de referencia</Etiqueta>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1, gap: 6 }}><Texto suave style={{ fontSize: 13 }}>En reposo</Texto>
            <TextInput style={campo} keyboardType="numeric" defaultValue={String(atleta.fcReposo)} accessibilityLabel="Pulso en reposo" onEndEditing={(e) => { const v = +e.nativeEvent.text; if (v >= 35 && v <= 100) actualizarAtleta({ fcReposo: v }); }} />
          </View>
          <View style={{ flex: 1, gap: 6 }}><Texto suave style={{ fontSize: 13 }}>Máximo</Texto>
            <TextInput style={campo} keyboardType="numeric" defaultValue={String(atleta.fcMax)} accessibilityLabel="Pulso máximo" onEndEditing={(e) => { const v = +e.nativeEvent.text; if (v >= 150 && v <= 220) actualizarAtleta({ fcMax: v }); }} />
          </View>
        </View>
        <Texto suave style={{ fontSize: 13 }}>Toda la carga se recalcula con estos valores. Los de la demo salen de la mediana del dataset real (nivel intermedio).</Texto>
      </Tarjeta>
      <Etiqueta>Más</Etiqueta>
      <Fila icono="people" titulo="Equipo ATUK" detalle="Vista del entrenador: quién está en riesgo" onPress={() => router.push('/equipo')} />
      <Fila icono="stats-chart" titulo="Tendencias" detalle="Fuerza, cardio, tonelaje y kilómetros" onPress={() => router.push('/tendencias')} />
      <Fila icono="calendar-outline" titulo="Plan de la semana" onPress={() => router.push('/plan')} />
      <Fila icono="analytics" titulo="Datos reales" detalle="973 sesiones de gimnasio analizadas" onPress={() => router.push('/datos')} />
      <Fila icono="calculator" titulo="Cómo se calcula" onPress={() => router.push('/metodo')} />
      <Boton secundario icono="log-out" onPress={() => router.replace('/bienvenida')}>Cerrar sesión</Boton>
    </Pantalla>
  );
}
