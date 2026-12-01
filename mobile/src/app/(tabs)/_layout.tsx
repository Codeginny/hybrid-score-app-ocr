import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { c, f } from '../../ui/tema';

const ICONOS = { hoy: 'pulse', entrenar: 'add-circle', historial: 'calendar', carrera: 'flag', perfil: 'person' } as const;

export default function Pestanas() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: c.acento,
        tabBarInactiveTintColor: c.suave,
        tabBarStyle: { backgroundColor: c.superficie, borderTopColor: c.borde, height: 66, paddingTop: 6, paddingBottom: 10 },
        tabBarLabelStyle: { fontFamily: f.medio, fontSize: 11 },
        tabBarIcon: ({ color, size }) => <Ionicons name={ICONOS[route.name as keyof typeof ICONOS]} size={size} color={color} />,
      })}>
      <Tabs.Screen name="hoy" options={{ title: 'Hoy' }} />
      <Tabs.Screen name="entrenar" options={{ title: 'Registrar' }} />
      <Tabs.Screen name="historial" options={{ title: 'Historial' }} />
      <Tabs.Screen name="carrera" options={{ title: 'Carrera' }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}
