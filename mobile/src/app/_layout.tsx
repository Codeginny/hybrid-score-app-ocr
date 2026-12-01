import { BarlowCondensed_700Bold, BarlowCondensed_800ExtraBold_Italic } from '@expo-google-fonts/barlow-condensed';
import { Inter_400Regular, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProveedorEstado } from '../lib/estado';
import { c } from '../ui/tema';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Raiz() {
  const [listas] = useFonts({ BarlowCondensed_700Bold, BarlowCondensed_800ExtraBold_Italic, Inter_400Regular, Inter_600SemiBold, Inter_700Bold });
  useEffect(() => { if (listas) SplashScreen.hideAsync().catch(() => {}); }, [listas]);
  if (!listas) return null;
  return (
    <SafeAreaProvider>
      <ProveedorEstado>
        <StatusBar style="light" />
        {/* En la web se muestra con el ancho de un celular */}
        <View style={{ flex: 1, backgroundColor: '#050506', alignItems: 'center' }}>
          <View style={{ flex: 1, width: '100%', maxWidth: Platform.OS === 'web' ? 430 : undefined, backgroundColor: c.fondo }}>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.fondo }, animation: 'slide_from_right' }} />
          </View>
        </View>
      </ProveedorEstado>
    </SafeAreaProvider>
  );
}
