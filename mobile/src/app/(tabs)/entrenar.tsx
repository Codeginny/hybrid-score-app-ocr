import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { HOY, PLANEADA } from '../../lib/atleta';
import { cargaSesion, NOMBRE_TIPO, serie, sumarDias, zona, type Tipo } from '../../lib/carga';
import { coma, fechaCorta, useEstado } from '../../lib/estado';
import { Boton, Etiqueta, Pantalla, Pildora, Tarjeta, Texto } from '../../ui/base';
import { c, f } from '../../ui/tema';

const campo = { backgroundColor: c.superficie2, borderRadius: 14, borderWidth: 1, borderColor: c.borde, color: c.texto, padding: 13, fontFamily: f.texto, fontSize: 15 } as const;
type Ejercicio = { nombre: string; series: string; reps: string; kg: string };

function Opciones<T extends string | number>({ valores, valor, onChange, texto }: { valores: T[]; valor: T; onChange: (v: T) => void; texto: (v: T) => string }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {valores.map((v) => (
        <Pressable key={String(v)} accessibilityRole="button" accessibilityState={{ selected: v === valor }} onPress={() => onChange(v)}
          style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, borderColor: v === valor ? c.acento : c.borde, backgroundColor: v === valor ? '#EF1E2226' : c.superficie2 }}>
          <Text style={{ color: v === valor ? c.acento : c.texto, fontFamily: f.medio }}>{texto(v)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function Entrenar() {
  const { recorte } = useLocalSearchParams<{ recorte?: string }>();
  const { atleta, sesiones, agregar } = useEstado();
  const factor = recorte ? 1 - Number(recorte) / 100 : 1;
  const [tipo, setTipo] = useState<Tipo>('fuerza');
  const [fecha, setFecha] = useState(HOY);
  const [minutos, setMinutos] = useState(String(Math.round(PLANEADA.minutos * factor)));
  const [fc, setFc] = useState('134');
  const [rpe, setRpe] = useState(7);
  const [km, setKm] = useState('8');
  const [ejercicios, setEjercicios] = useState<Ejercicio[]>([
    { nombre: 'Sentadilla', series: '5', reps: '5', kg: String(Math.round(70 * factor)) },
    { nombre: 'Peso muerto', series: '4', reps: '5', kg: String(Math.round(85 * factor)) },
    { nombre: 'Estocadas', series: '3', reps: '10', kg: '20' },
  ]);
  const [listo, setListo] = useState('');

  const tonelaje = ejercicios.reduce((a, e) => a + (+e.series || 0) * (+e.reps || 0) * (+e.kg || 0), 0);
  const fcNum = +fc, minNum = +minutos;
  const fcMal = !fcNum || fcNum < atleta.fcReposo || fcNum > atleta.fcMax;
  const minMal = !minNum || minNum < 5 || minNum > 300;
  const borrador = { id: 'nuevo', fecha, tipo, minutos: minNum || 0, fcProm: fcNum || 0, tonelaje: tipo === 'fuerza' ? tonelaje : undefined, km: tipo === 'carrera' ? +km : undefined, nota: `${NOMBRE_TIPO[tipo]} · esfuerzo ${rpe}/10` };
  const carga = fcMal || minMal ? 0 : cargaSesion(borrador, atleta);

  // cómo queda el índice si se guarda
  const despues = useMemo(() => {
    if (!carga) return null;
    const d = serie([...sesiones, borrador], atleta, sumarDias(HOY, -84), HOY);
    return d[d.length - 1].acwr;
  }, [carga, sesiones, fecha]); // eslint-disable-line react-hooks/exhaustive-deps

  const editar = (i: number, k: keyof Ejercicio, v: string) => setEjercicios((l) => l.map((e, j) => (j === i ? { ...e, [k]: v } : e)));
  const guardar = () => {
    agregar({ ...borrador, id: `propia-${Date.now()}` });
    setListo(`Guardada: ${carga} puntos el ${fechaCorta(fecha)}.`);
    setTimeout(() => router.push('/historial'), 900);
  };

  return (
    <Pantalla etiqueta="Nueva sesión" titulo="Registrar entrenamiento">
      {recorte ? <Tarjeta destacada><Texto>Precargué la sesión de hoy con el recorte del {recorte} % que te recomendé.</Texto></Tarjeta> : null}
      <Tarjeta>
        <Etiqueta>Tipo</Etiqueta>
        <Opciones valores={['fuerza', 'wod', 'carrera'] as Tipo[]} valor={tipo} onChange={setTipo} texto={(t) => NOMBRE_TIPO[t]} />
        <Etiqueta style={{ marginTop: 8 }}>Fecha</Etiqueta>
        <Opciones valores={[HOY, sumarDias(HOY, -1), sumarDias(HOY, -2)]} valor={fecha} onChange={setFecha} texto={(d) => (d === HOY ? 'Hoy' : d === sumarDias(HOY, -1) ? 'Ayer' : fechaCorta(d))} />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
          <View style={{ flex: 1, gap: 6 }}>
            <Etiqueta>Minutos</Etiqueta>
            <TextInput style={[campo, minMal && { borderColor: c.riesgo }]} keyboardType="numeric" value={minutos} onChangeText={setMinutos} accessibilityLabel="Duración en minutos" />
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <Etiqueta>Pulso promedio</Etiqueta>
            <TextInput style={[campo, fcMal && { borderColor: c.riesgo }]} keyboardType="numeric" value={fc} onChangeText={setFc} accessibilityLabel="Frecuencia cardíaca promedio" />
          </View>
        </View>
        <Text style={{ color: fcMal || minMal ? c.riesgo : c.suave, fontFamily: f.texto, fontSize: 12 }}>
          {fcMal ? `El pulso tiene que estar entre tu reposo (${atleta.fcReposo}) y tu máxima (${atleta.fcMax}).` : minMal ? 'La duración va de 5 a 300 minutos.' : 'El pulso promedio lo ves en el reloj al terminar.'}
        </Text>
        <Etiqueta style={{ marginTop: 8 }}>Esfuerzo percibido (1 a 10)</Etiqueta>
        <Opciones valores={[5, 6, 7, 8, 9, 10]} valor={rpe} onChange={setRpe} texto={(v) => String(v)} />
      </Tarjeta>

      {tipo === 'fuerza' && (
        <Tarjeta>
          <Etiqueta>Ejercicios · series × reps × kg</Etiqueta>
          {ejercicios.map((e, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <TextInput style={[campo, { flex: 2.4, minWidth: 0, width: 0, padding: 10 }]} value={e.nombre} onChangeText={(v) => editar(i, 'nombre', v)} accessibilityLabel="Ejercicio" />
              {(['series', 'reps', 'kg'] as const).map((k) => (
                <TextInput key={k} style={[campo, { flex: 1, minWidth: 0, width: 0, padding: 10, textAlign: 'center' }]} keyboardType="numeric" value={e[k]} onChangeText={(v) => editar(i, k, v)} accessibilityLabel={k} />
              ))}
            </View>
          ))}
          <Boton secundario icono="add" onPress={() => setEjercicios((l) => [...l, { nombre: 'Ejercicio', series: '3', reps: '10', kg: '10' }])}>Agregar ejercicio</Boton>
          <Texto>Tonelaje: <Text style={{ fontFamily: f.negrita }}>{tonelaje.toLocaleString('es-AR')} kg</Text></Texto>
          <Texto suave style={{ fontSize: 13 }}>En la fuerza pesada el pulso no sube tanto como el esfuerzo: el tonelaje lo corrige.</Texto>
        </Tarjeta>
      )}
      {tipo === 'carrera' && (
        <Tarjeta>
          <Etiqueta>Distancia (km)</Etiqueta>
          <TextInput style={campo} keyboardType="decimal-pad" value={km} onChangeText={setKm} accessibilityLabel="Distancia en kilómetros" />
          {+km > 0 && minNum > 0 && <Texto suave>Ritmo: {Math.floor(minNum / +km)}:{String(Math.round(((minNum / +km) % 1) * 60)).padStart(2, '0')} min/km</Texto>}
        </Tarjeta>
      )}

      <Tarjeta destacada>
        <Etiqueta>Esta sesión suma</Etiqueta>
        <Text style={{ color: c.texto, fontFamily: f.titular, fontSize: 44 }}>{carga} <Text style={{ fontSize: 18 }}>puntos</Text></Text>
        {despues != null && (
          <View style={{ gap: 6 }}>
            <Texto suave>Con esta sesión tu ACWR quedaría en {coma(despues)}.</Texto>
            <Pildora zona={zona(despues)} />
          </View>
        )}
        <Boton icono="save" deshabilitado={!carga} onPress={guardar}>Guardar sesión</Boton>
        {listo ? <Text accessibilityLiveRegion="polite" style={{ color: c.optima, fontFamily: f.medio }}>{listo}</Text> : null}
      </Tarjeta>
    </Pantalla>
  );
}
