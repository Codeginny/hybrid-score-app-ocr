# Hybrid-Score

App Android (Expo + React Native) para la comunidad **ATUK OCR Running**: junta la carga de fuerza, WODs y carrera en un solo índice diario y recomienda cuánto aflojar.

- `mobile/` — la app (14 pantallas). `npx expo start --web --port 8105` para verla en el navegador; `npx expo start --android` para el celular.
- `datos/` — dataset público *Gym Members Exercise Tracking* (Kaggle, 973 sesiones).
- `app/` — primera versión web (Vite), reemplazada por la app móvil; acá vive el script que resume el dataset.
- `marca-atuk/` — láminas de la identidad de ATUK (Studio Ginny).
- `docs/capturas/` — capturas anotadas generadas con `node mobile/scripts/anotar.mjs ../docs/capturas`.

## Cómo se calcula
- **TRIMP** de Banister por sesión (pulso y duración) + corrección por tonelaje en fuerza.
- **ACWR** = carga media 7 días / carga media 28 días (óptimo 0,8 a 1,3).
- **Recomendación**: máximo de carga para hoy sin pasar de 1,3 × la base, expresado como porcentaje de recorte; el check-in matinal suma recorte si la disposición es baja.

La atleta de la demo, su equipo y su historial de 12 semanas son **simulados** (el dataset no tiene fechas); los rangos de pulso salen de la mediana real del dataset.

## Cómo correrla

```bash
cd mobile
npm install
npx expo start --web --port 8105   # en el navegador, con ancho de celular
npx expo start --android           # en un celular con Expo Go
```
