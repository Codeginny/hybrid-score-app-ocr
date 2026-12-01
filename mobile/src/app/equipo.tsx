import { Text, View } from 'react-native';
import { EQUIPO } from '../lib/atleta';
import { indice, zona } from '../lib/carga';
import { coma } from '../lib/estado';
import { Lineas, Pantalla, Pildora, Tarjeta, Texto } from '../ui/base';
import { c, COLOR_ZONA, f } from '../ui/tema';

export default function Equipo() {
  const orden = [...EQUIPO].sort((a, b) => b.acwr - a.acwr);
  const enRiesgo = orden.filter((m) => zona(m.acwr) === 'riesgo' || zona(m.acwr) === 'alerta').length;
  return (
    <Pantalla volver etiqueta="Vista del entrenador · ATUK OCR Running" titulo="Equipo">
      <Tarjeta destacada>
        <Text style={{ color: c.texto, fontFamily: f.titular, fontSize: 34 }}>{enRiesgo} de {EQUIPO.length} atletas</Text>
        <Texto>necesitan bajar la carga esta semana. Ordené el equipo de mayor a menor riesgo para que veas primero a quién llamar.</Texto>
      </Tarjeta>
      {orden.map((m) => {
        const z = zona(m.acwr);
        return (
          <Tarjeta key={m.nombre} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: COLOR_ZONA[z] + '33', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: COLOR_ZONA[z], fontFamily: f.titular, fontSize: 22 }}>{indice(m.acwr)}</Text>
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ color: c.texto, fontFamily: f.medio, fontSize: 16 }}>{m.nombre} <Text style={{ color: c.suave, fontSize: 13 }}>· {m.rol}</Text></Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Pildora zona={z} /><Text style={{ color: c.suave, fontFamily: f.medio }}>{coma(m.acwr)}</Text></View>
            </View>
            <Lineas ancho={110} alto={50} min={0.4} max={1.9} series={[{ valores: m.dias.slice(-28).map((d) => d.acwr), color: COLOR_ZONA[z], grosor: 2 }]} />
          </Tarjeta>
        );
      })}
      <Texto suave style={{ fontSize: 12 }}>El equipo es ficticio.</Texto>
    </Pantalla>
  );
}
