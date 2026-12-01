// Hybrid-Score para ATUK OCR Running: negro, blanco y rojo ATUK.
export const c = {
  fondo: '#0B0B0C',
  superficie: '#16171B',
  superficie2: '#1F2026',
  borde: '#2A2C34',
  acento: '#EF1E22',
  acentoSuave: '#FFD9DA',
  texto: '#F4F4F6',
  suave: '#9A9CAA',
  optima: '#34D399',
  baja: '#60A5FA',
  alerta: '#FBBF24',
  riesgo: '#FF6B6E',
};

export const f = {
  titular: 'BarlowCondensed_800ExtraBold_Italic',
  titular2: 'BarlowCondensed_700Bold',
  texto: 'Inter_400Regular',
  medio: 'Inter_600SemiBold',
  negrita: 'Inter_700Bold',
};

export const COLOR_ZONA = { baja: c.baja, optima: c.optima, alerta: c.alerta, riesgo: c.riesgo } as const;
