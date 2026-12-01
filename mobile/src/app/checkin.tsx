import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { disposicion, HOY } from '../lib/atleta';
import { useEstado } from '../lib/estado';
import { Anillo, Boton, Etiqueta, Pantalla, Tarjeta, Texto } from '../ui/base';
import { c, f } from '../ui/tema';

function Escala({ titulo, valor, onChange, extremos }: { titulo: string; valor: number; onChange: (v: number) => void; extremos: [string, string] }) {
  return (
    <Tarjeta>
      <Etiqueta>{titulo}</Etiqueta>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[1, 2, 3, 4, 5].map((v) => (
          <Pressable key={v} accessibilityRole="radio" accessibilityState={{ checked: v === valor }} accessibilityLabel={`${titulo}: ${v} de 5`} onPress={() => onChange(v)}
            style={{ flex: 1, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: v === valor ? c.acento : c.superficie2 }}>
            <Text style={{ color: v === valor ? '#fff' : c.texto, fontFamily: f.titular2, fontSize: 20 }}>{v}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: c.suave, fontSize: 12, fontFamily: f.texto }}>{extremos[0]}</Text>
        <Text style={{ color: c.suave, fontSize: 12, fontFamily: f.texto }}>{extremos[1]}</Text>
      </View>
    </Tarjeta>
  );
}

export default function CheckIn() {
  const { atleta, checkIn, guardarCheckIn } = useEstado();
  const [sueno, setSueno] = useState(checkIn?.sueno ?? 6);
  const [calidad, setCalidad] = useState(checkIn?.calidad ?? 3);
  const [piernas, setPiernas] = useState(checkIn?.piernas ?? 2);
  const [animo, setAnimo] = useState(checkIn?.animo ?? 3);
  const [fc, setFc] = useState(checkIn?.fcReposo ?? atleta.fcReposo + 5);
  const ci = { fecha: HOY, sueno, calidad, piernas, animo, fcReposo: fc };
  const d = disposicion(ci, atleta.fcReposo);
  const col = d < 45 ? c.riesgo : d < 60 ? c.alerta : c.optima;

  return (
    <Pantalla volver etiqueta="Check-in matinal" titulo="¿Cómo amaneciste?">
      <Tarjeta>
        <Etiqueta>Horas de sueño</Etiqueta>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Boton secundario icono="remove" onPress={() => setSueno(Math.max(3, sueno - 0.5))}>{''}</Boton>
          <Text style={{ color: c.texto, fontFamily: f.titular, fontSize: 40 }}>{String(sueno).replace('.', ',')} h</Text>
          <Boton secundario icono="add" onPress={() => setSueno(Math.min(11, sueno + 0.5))}>{''}</Boton>
        </View>
      </Tarjeta>
      <Escala titulo="Calidad del sueño" valor={calidad} onChange={setCalidad} extremos={['Muy mala', 'Excelente']} />
      <Escala titulo="Piernas" valor={piernas} onChange={setPiernas} extremos={['Muy cargadas', 'Livianas']} />
      <Escala titulo="Ánimo y ganas" valor={animo} onChange={setAnimo} extremos={['Sin ganas', 'A full']} />
      <Tarjeta>
        <Etiqueta>Pulso en reposo al despertar</Etiqueta>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Boton secundario icono="remove" onPress={() => setFc(fc - 1)}>{''}</Boton>
          <Text style={{ color: c.texto, fontFamily: f.titular, fontSize: 40 }}>{fc} ppm</Text>
          <Boton secundario icono="add" onPress={() => setFc(fc + 1)}>{''}</Boton>
        </View>
        <Texto suave style={{ fontSize: 13 }}>Tu pulso de siempre es {atleta.fcReposo}. Si amanece más alto, el cuerpo todavía se está recuperando.</Texto>
      </Tarjeta>
      <Tarjeta destacada style={{ alignItems: 'center' }}>
        <Etiqueta>Disposición de hoy</Etiqueta>
        <Anillo valor={d} color={col} tam={150} />
        <Texto suave style={{ textAlign: 'center' }}>{d < 45 ? 'Amaneciste cansada: a la recomendación del día le sumo un 15 % de recorte.' : d < 60 ? 'Algo cansada: ajusto un 5 % más.' : 'Amaneciste bien: la recomendación sigue igual.'}</Texto>
      </Tarjeta>
      <Boton icono="checkmark" onPress={() => { guardarCheckIn(ci); router.back(); }}>Guardar check-in</Boton>
    </Pantalla>
  );
}
