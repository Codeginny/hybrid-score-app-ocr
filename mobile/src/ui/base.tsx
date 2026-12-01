// Piezas de interfaz compartidas: pantalla, tarjeta, botón, píldora de zona, anillo y gráficos en SVG.
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { ZONAS, type Zona } from '../lib/carga';
import { c, COLOR_ZONA, f } from './tema';

export function Pantalla({ children, titulo, volver, etiqueta, derecha }: { children: ReactNode; titulo?: string; volver?: boolean; etiqueta?: string; derecha?: ReactNode }) {
  const ins = useSafeAreaInsets();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.fondo }} contentContainerStyle={{ padding: 18, paddingTop: ins.top + 14, paddingBottom: 110, gap: 14 }}>
      {(titulo || volver) && (
        <View style={{ gap: 6, marginBottom: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            {volver ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Volver" onPress={() => (router.canGoBack() ? router.back() : router.replace('/hoy'))} style={s.volver}>
                <Ionicons name="chevron-back" size={22} color={c.texto} />
              </Pressable>
            ) : <View />}
            {derecha}
          </View>
          {etiqueta && <Etiqueta>{etiqueta}</Etiqueta>}
          {titulo && <Text style={s.h1}>{titulo}</Text>}
        </View>
      )}
      {children}
    </ScrollView>
  );
}

export const Titulo = ({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) => <Text style={[s.h2, style]}>{children}</Text>;
export const Etiqueta = ({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) => <Text style={[s.etiqueta, style]}>{children}</Text>;
export const Texto = ({ children, suave, style }: { children: ReactNode; suave?: boolean; style?: StyleProp<TextStyle> }) => <Text style={[s.texto, suave && { color: c.suave }, style]}>{children}</Text>;

export function Tarjeta({ children, destacada, style }: { children: ReactNode; destacada?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.tarjeta, destacada && s.destacada, style]}>{children}</View>;
}

export function Boton({ children, onPress, secundario, icono, deshabilitado }: { children: ReactNode; onPress: () => void; secundario?: boolean; icono?: keyof typeof Ionicons.glyphMap; deshabilitado?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: deshabilitado }} disabled={deshabilitado} onPress={onPress}
      style={({ pressed }) => [s.boton, secundario && s.botonSec, deshabilitado && { opacity: 0.4 }, pressed && { opacity: 0.8 }]}>
      {icono && <Ionicons name={icono} size={18} color={secundario ? c.texto : '#fff'} />}
      <Text style={[s.botonTxt, secundario && { color: c.texto }]}>{children}</Text>
    </Pressable>
  );
}

export function Pildora({ zona, texto }: { zona: Zona; texto?: string }) {
  const col = COLOR_ZONA[zona];
  return (
    <View style={[s.pildora, { backgroundColor: col + '26' }]}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: col }} />
      <Text style={{ color: col, fontFamily: f.medio, fontSize: 13 }}>{texto ?? ZONAS[zona].nombre}</Text>
    </View>
  );
}

export function Cifra({ etiqueta, valor, nota }: { etiqueta: string; valor: string; nota?: string }) {
  return (
    <View style={s.cifra}>
      <Text style={{ color: c.suave, fontSize: 12, fontFamily: f.texto }}>{etiqueta}</Text>
      <Text style={{ color: c.texto, fontSize: 22, fontFamily: f.titular2 }}>{valor}</Text>
      {nota && <Text style={{ color: c.suave, fontSize: 11, fontFamily: f.texto }}>{nota}</Text>}
    </View>
  );
}

export function Fila({ icono, titulo, detalle, derecha, onPress }: { icono?: keyof typeof Ionicons.glyphMap; titulo: string; detalle?: string; derecha?: ReactNode; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} style={({ pressed }) => [s.fila, pressed && { opacity: 0.8 }]}>
      {icono && <View style={s.filaIcono}><Ionicons name={icono} size={18} color={c.acento} /></View>}
      <View style={{ flex: 1 }}>
        <Text style={{ color: c.texto, fontFamily: f.medio, fontSize: 15 }}>{titulo}</Text>
        {detalle && <Text style={{ color: c.suave, fontFamily: f.texto, fontSize: 13 }}>{detalle}</Text>}
      </View>
      {derecha}
      {onPress && <Ionicons name="chevron-forward" size={18} color={c.suave} />}
    </Pressable>
  );
}

export function Anillo({ valor, color, tam = 190, subtitulo = 'de 100' }: { valor: number; color: string; tam?: number; subtitulo?: string }) {
  const r = tam / 2 - 12, l = 2 * Math.PI * r;
  return (
    <View style={{ width: tam, height: tam, alignSelf: 'center' }} accessible accessibilityLabel={`${valor} ${subtitulo}`}>
      <View style={{ transform: [{ rotate: '-90deg' }] }}>
        <Svg width={tam} height={tam}>
          <Circle cx={tam / 2} cy={tam / 2} r={r} stroke={c.superficie2} strokeWidth={14} fill="none" />
          <Circle cx={tam / 2} cy={tam / 2} r={r} stroke={color} strokeWidth={14} fill="none" strokeLinecap="round"
            strokeDasharray={`${(l * Math.max(valor, 1)) / 100} ${l}`} />
        </Svg>
      </View>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ color: c.texto, fontFamily: f.titular, fontSize: tam * 0.32 }}>{valor}</Text>
        <Text style={{ color: c.suave, fontFamily: f.texto, fontSize: 12 }}>{subtitulo}</Text>
      </View>
    </View>
  );
}

// Línea con franja de referencia (zona óptima) y etiquetas de eje mínimas
export function Lineas({ series, ancho, alto = 180, min, max, franja, etiquetas }: {
  series: { valores: (number | null)[]; color: string; grosor?: number }[];
  ancho: number; alto?: number; min: number; max: number; franja?: [number, number]; etiquetas?: string[];
}) {
  const mini = alto < 80;
  const pad = mini ? { l: 2, r: 2, t: 4, b: 4 } : { l: 34, r: 8, t: 8, b: 22 };
  const w = ancho - pad.l - pad.r, h = alto - pad.t - pad.b;
  const n = series[0].valores.length;
  const x = (i: number) => pad.l + (i / Math.max(n - 1, 1)) * w;
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * h;
  const marcas = [min, (min + max) / 2, max];
  return (
    <Svg width={ancho} height={alto}>
      {franja && <Rect x={pad.l} y={y(franja[1])} width={w} height={y(franja[0]) - y(franja[1])} fill={c.optima} opacity={0.12} />}
      {!mini && marcas.map((m) => (
        <SvgText key={m} x={pad.l - 6} y={y(m) + 4} fill={c.suave} fontSize={10} textAnchor="end">{String(Math.round(m * 100) / 100).replace('.', ',')}</SvgText>
      ))}
      <Line x1={pad.l} x2={pad.l + w} y1={pad.t + h} y2={pad.t + h} stroke={c.borde} />
      {series.map((se, k) => {
        let d = '';
        se.valores.forEach((v, i) => { if (v == null) return; d += `${d ? 'L' : 'M'}${x(i).toFixed(1)},${y(Math.min(Math.max(v, min), max)).toFixed(1)}`; });
        return <Path key={k} d={d} stroke={se.color} strokeWidth={se.grosor ?? 3} fill="none" strokeLinejoin="round" strokeLinecap="round" />;
      })}
      {etiquetas?.map((e, i) => e && (
        <SvgText key={i} x={x(i)} y={alto - 6} fill={c.suave} fontSize={10} textAnchor="middle">{e}</SvgText>
      ))}
    </Svg>
  );
}

// Barras apiladas: cada barra es una lista de [valor, color]
export function Barras({ datos, ancho, alto = 170, etiquetas }: { datos: [number, string][][]; ancho: number; alto?: number; etiquetas: string[] }) {
  const pad = { l: 8, r: 8, t: 8, b: 22 };
  const w = ancho - pad.l - pad.r, h = alto - pad.t - pad.b;
  const max = Math.max(...datos.map((b) => b.reduce((a, [v]) => a + v, 0)), 1);
  const bw = (w / datos.length) * 0.62;
  return (
    <Svg width={ancho} height={alto}>
      {datos.map((barra, i) => {
        let base = pad.t + h;
        const cx = pad.l + (i + 0.5) * (w / datos.length);
        return (
          <G key={i}>
            {barra.map(([v, col], k) => {
              const bh = (v / max) * h;
              base -= bh;
              return <Rect key={k} x={cx - bw / 2} y={base} width={bw} height={Math.max(bh, 0)} rx={k === barra.length - 1 ? 5 : 0} fill={col} />;
            })}
            <SvgText x={cx} y={alto - 6} fill={c.suave} fontSize={10} textAnchor="middle">{etiquetas[i]}</SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

export const s = StyleSheet.create({
  h1: { color: c.texto, fontFamily: f.titular, fontSize: 38, textTransform: 'uppercase', lineHeight: 40 },
  h2: { color: c.texto, fontFamily: f.titular2, fontSize: 22, textTransform: 'uppercase' },
  etiqueta: { color: c.suave, fontFamily: f.medio, fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase' },
  texto: { color: c.texto, fontFamily: f.texto, fontSize: 15, lineHeight: 22 },
  tarjeta: { backgroundColor: c.superficie, borderColor: c.borde, borderWidth: 1, borderRadius: 22, padding: 18, gap: 8 },
  destacada: { backgroundColor: '#2A1214', borderColor: '#EF1E2266' },
  boton: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: c.acento, borderRadius: 999, paddingVertical: 14, paddingHorizontal: 20 },
  botonSec: { backgroundColor: 'transparent', borderWidth: 1, borderColor: c.borde },
  botonTxt: { color: '#fff', fontFamily: f.negrita, fontSize: 15 },
  pildora: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 5, paddingHorizontal: 12, borderRadius: 999 },
  cifra: { flex: 1, backgroundColor: c.superficie2, borderRadius: 16, padding: 12, gap: 2 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.superficie2, borderRadius: 16, padding: 14 },
  filaIcono: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#EF1E221F', alignItems: 'center', justifyContent: 'center' },
  volver: { width: 40, height: 40, borderRadius: 20, backgroundColor: c.superficie, alignItems: 'center', justifyContent: 'center' },
});
