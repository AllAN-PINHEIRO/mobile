import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { useFocusEffect, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

export default function Perfil() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [foto, setFoto] = useState<string | null>(null);

  // carrega o nome e o email do usuário logado (gravados no login)
  useFocusEffect(
    useCallback(() => {
      AsyncStorage.multiGet(['@user_name', '@user_email', '@user_id']).then(async ([[, n], [, e], [, id]]) => {
        setNome(n ?? '');
        setEmail(e ?? '');
        setFoto(id ? await AsyncStorage.getItem(`@foto_perfil_${id}`) : null);
      });
    }, [])
  );
  // a foto fica guardada só neste celular, separada por usuário
  async function salvarFoto(uriTemporaria: string) {
    const id = await AsyncStorage.getItem('@user_id');
    if (!id) return;
    const destino = `${FileSystem.documentDirectory}foto_perfil_${id}_${Date.now()}.jpg`;
    await FileSystem.copyAsync({ from: uriTemporaria, to: destino });
    const anterior = await AsyncStorage.getItem(`@foto_perfil_${id}`);
    if (anterior) await FileSystem.deleteAsync(anterior, { idempotent: true });
    await AsyncStorage.setItem(`@foto_perfil_${id}`, destino);
    setFoto(destino);
  }

  async function escolherFoto(origem: 'galeria' | 'camera') {
    const permissao = origem === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Libere o acesso nas configurações do celular para trocar a foto.');
      return;
    }
    const opcoes: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.5 };
    const resultado = origem === 'camera'
      ? await ImagePicker.launchCameraAsync(opcoes)
      : await ImagePicker.launchImageLibraryAsync(opcoes);
    if (!resultado.canceled && resultado.assets[0]) {
      await salvarFoto(resultado.assets[0].uri);
    }
  }

  function trocarFoto() {
    Alert.alert('Foto do perfil', 'De onde quer pegar a foto?', [
      { text: 'Galeria', onPress: () => escolherFoto('galeria') },
      { text: 'Câmera', onPress: () => escolherFoto('camera') },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  }

//define um cabeçalho com imagem(mais tarde tenho que substituir para foto do usuario) e cria um menu com botão para o cadastro de bikes(ainda não tenho a tela de cadastro de bikes)
  return (
    <View style={styles.container}>
      {/* cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity onPress={trocarFoto} accessibilityLabel="Trocar foto do perfil">
          {foto ? (
            <Image source={{ uri: foto }} style={styles.profileImage} />
          ) : (
            <View style={[styles.profileImage, styles.semFoto]}>
              <Ionicons name="person" size={64} color="#9AA0A6" />
            </View>
          )}
          <View style={styles.botaoCamera}>
            <Ionicons name="camera" size={18} color="#fff" />
          </View>
        </TouchableOpacity>
        <Text style={styles.userName}>{nome}</Text>
        <Text style={styles.userEmail}>{email}</Text>
      </View>

      {/* menu */}
      <View style={styles.menu}>
        <TouchableOpacity 
          style={styles.menuButton} 
          onPress={() => router.push('/minhas-bikes' as any)}
        >
          <View style={styles.iconContainer}>
            <Ionicons name="bicycle-outline" size={24} color="#007AFF" />
          </View>
          <Text style={styles.menuText}>Minhas Bikes</Text>
          <Ionicons name="chevron-forward-outline" size={22} color="#ccc" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA', 
  },
  header: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#EAEAEA',
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60, 
    backgroundColor: '#E1E4E8',
    marginBottom: 15,
  },
  semFoto: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  botaoCamera: {
    position: 'absolute',
    right: 4,
    bottom: 18,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  userEmail: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  menu: {
    marginTop: 30,
    paddingHorizontal: 20,
  },
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E5F1FF', 
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  menuText: {
    flex: 1, 
    fontSize: 17,
    fontWeight: '600',
    color: '#333',
  },
});