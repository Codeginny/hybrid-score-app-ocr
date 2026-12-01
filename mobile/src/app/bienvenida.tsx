import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Anillo, Boton, Pildora, Texto } from '../ui/base';
import { c, f } from '../ui/tema';

const PASOS = [
  { icono: 'barbell', titulo: 'Fuerza, WODs y carrera en una sola cuenta', texto: 'Tu app de pesas no sabe que el miércoles hiciste un WOD y el domingo corrés 10 km con obstáculos. Hybrid-Score lo junta todo en una misma unidad de carga.' },
  { icono: 'speedometer', titulo: 'Un número cada mañana', texto: 'Compara tu última semana con tu base de las últimas cuatro y te dice si hoy conviene apretar o aflojar, y cuánto.' },
  { icono: 'flag', titulo: 'Llegá entero a la carrera', texto: 'Simulá las semanas previas a la competencia y elegí el plan que te deja fresco el día de la largada.' },
] as const;

export default function Bienvenida() {
  const ins = useSafeAreaInsets();
  const [paso, setPaso] = useState(0);
  const p = PASOS[paso];
  return (
    <View style={{ flex: 1, padding: 22, paddingTop: ins.top + 20, paddingBottom: ins.bottom + 22, justifyContent: 'space-between' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Image source={require('../../assets/images/icon.png')} style={{ width: 36, height: 36, borderRadius: 10 }} />
        <View>
          <Text style={{ color: c.texto, fontFamily: f.titular, fontSize: 24 }}>HYBRID<Text style={{ color: c.acento }}>-SCORE</Text></Text>
          <Text style={{ color: c.suave, fontFamily: f.medio, fontSize: 10, letterSpacing: 1.4 }}>PARA ATUK OCR RUNNING</Text>
        </View>
      </View>

      <View style={{ alignItems: 'center', gap: 18 }}>
        {paso === 1 ? (
          <View style={{ gap: 10, alignItems: 'center' }}>
            <Anillo valor={64} color={c.alerta} tam={170} />
            <Pildora zona="alerta" texto="Precaución · bajá un 20 %" />
          </View>
        ) : (
          <View style={{ width: 150, height: 150, borderRadius: 40, backgroundColor: '#EF1E221F', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={p.icono} size={72} color={c.acento} />
          </View>
        )}
        <Text style={{ color: c.texto, fontFamily: f.titular, fontSize: 34, textAlign: 'center', textTransform: 'uppercase', lineHeight: 36 }}>{p.titulo}</Text>
        <Texto suave style={{ textAlign: 'center' }}>{p.texto}</Texto>
      </View>

      <View style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }} accessibilityLabel={`Paso ${paso + 1} de 3`}>
          {PASOS.map((_, i) => <View key={i} style={{ width: i === paso ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: i === paso ? c.acento : c.borde }} />)}
        </View>
        {paso < 2 ? <Boton onPress={() => setPaso(paso + 1)}>Siguiente</Boton> : <Boton icono="log-in" onPress={() => router.push('/ingresar')}>Empezar</Boton>}
        {paso < 2 && <Boton secundario onPress={() => router.push('/ingresar')}>Saltar</Boton>}
      </View>
    </View>
  );
}
