import { router } from 'expo-router';
import { Text, TextInput, View } from 'react-native';
import { Boton, Etiqueta, Pantalla, Tarjeta, Texto } from '../ui/base';
import { c, f } from '../ui/tema';

const campo = { backgroundColor: c.superficie2, borderRadius: 14, borderWidth: 1, borderColor: c.borde, color: c.texto, padding: 14, fontFamily: f.texto, fontSize: 15 } as const;

export default function Ingresar() {
  const entrar = () => router.replace('/hoy');
  return (
    <Pantalla volver etiqueta="Comunidad ATUK" titulo="Ingresá a tu cuenta">
      <Tarjeta destacada>
        <Etiqueta>Modo demo</Etiqueta>
        <Texto>Entrás como <Text style={{ fontFamily: f.negrita }}>Martina</Text>, atleta de ATUK con 12 semanas de entrenamiento cargadas y una carrera de obstáculos en 13 días.</Texto>
        <Boton icono="flash" onPress={entrar}>Entrar como atleta demo</Boton>
      </Tarjeta>
      <Tarjeta>
        <View style={{ gap: 6 }}><Etiqueta>Email</Etiqueta><TextInput style={campo} value="martina@atuk.demo" editable={false} accessibilityLabel="Email" /></View>
        <View style={{ gap: 6 }}><Etiqueta>Contraseña</Etiqueta><TextInput style={campo} value="demo1234" secureTextEntry editable={false} accessibilityLabel="Contraseña" /></View>
        <Boton secundario onPress={entrar}>Ingresar</Boton>
        <Texto suave style={{ fontSize: 13 }}>Los datos de prueba ya están completos: la cuenta es de demostración.</Texto>
      </Tarjeta>
    </Pantalla>
  );
}
