import axios from 'axios';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_URL } from '@/constants/api';
import CampoSenha from '@/components/CampoSenha';
import TelaComTeclado from '@/components/TelaComTeclado';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  async function handleLogin() {
    if (!email || !senha) {
      alert('Preencha todos os campos');
      return;
    }
    
    try {
      // 1. Faz a requisição para a API
      const response = await axios.post(`${API_URL}/login`, {
        email: email.trim(),
        password: senha,
      });
      
      const usuario = response.data;
      
      
      await AsyncStorage.setItem('@user_id', String(usuario.id));
      // guarda nome e email para mostrar na tela de perfil
      await AsyncStorage.setItem('@user_name', usuario.name ?? '');
      await AsyncStorage.setItem('@user_email', usuario.email ?? '');

      if (!usuario.bikes || usuario.bikes.length === 0) {
        router.replace({ pathname: '/onboarding', params: { userId: usuario.id } });
      } else {
        await AsyncStorage.setItem('@bike_id', String(usuario.bikes[0].id));
        router.replace('/(tabs)');
      }
            
    } catch (error: any) {
      console.log(error?.message);
      alert(error?.response?.data?.error ?? 'Não foi possível entrar. Verifique sua conexão e tente de novo.');
    }
  }

  return (
    <TelaComTeclado contentContainerStyle={styles.container}>
      <Text style={styles.title}>Login</Text>
      <Text style={styles.rotulo}>Email</Text>
      <TextInput placeholderTextColor="#8A8A8A" style={styles.input} placeholder="seuemail@exemplo.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Text style={styles.rotulo}>Senha</Text>
      <CampoSenha placeholder="Sua senha" value={senha} onChangeText={setSenha} />
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Entrar</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => router.push('/cadastro')}>
        <Text style={styles.link}>Não tem conta? Cadastre-se</Text>
      </TouchableOpacity>
    </TelaComTeclado>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#fff', justifyContent: 'center', padding: 20 },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 30, textAlign: 'center' },
  rotulo: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6 },
  input: { backgroundColor: '#fff', color: '#111', borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 15, marginBottom: 15, fontSize: 16 },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 15 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  link: { textAlign: 'center', color: '#007AFF' },
});