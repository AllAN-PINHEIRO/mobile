import { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/* campo de senha com botão de olho para mostrar ou esconder o que foi digitado */
export default function CampoSenha(props: TextInputProps) {
  const [visivel, setVisivel] = useState(false);

  return (
    <View style={styles.container}>
      <TextInput
        {...props}
        style={styles.input}
        placeholderTextColor="#8A8A8A"
        secureTextEntry={!visivel}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TouchableOpacity
        style={styles.olho}
        onPress={() => setVisivel(!visivel)}
        accessibilityLabel={visivel ? 'Esconder senha' : 'Mostrar senha'}
      >
        <Ionicons name={visivel ? 'eye-off-outline' : 'eye-outline'} size={22} color="#666" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderWidth: 1, borderColor: '#ccc', borderRadius: 8, marginBottom: 15,
  },
  input: { flex: 1, color: '#111', padding: 15, fontSize: 16 },
  olho: { paddingHorizontal: 14, paddingVertical: 12 },
});
