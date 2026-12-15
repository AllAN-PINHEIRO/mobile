import axios from 'axios';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

import { API_URL } from '@/constants/api';
import CampoSenha from '@/components/CampoSenha';
import TelaComTeclado from '@/components/TelaComTeclado';

export default function Cadastro() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  async function handleCadastro() {
    if (!nome || !email || !senha) {
      alert('Preencha todos os campos');
      return;
    }
    try {
      await axios.post(`${API_URL}/usuario`, {
        name: nome,
        email: email.trim(),
        password: senha,
      });
      alert('Usuário cadastrado com sucesso');
      router.push('/');
    } catch (error: any) {
      console.log(error?.message);
      alert(error?.response?.data?.error ?? 'Não foi possível cadastrar. Verifique sua conexão e tente de novo.');
    }
  }

  return (
    <TelaComTeclado contentContainerStyle={styles.container}>
      <Text style={styles.title}>Cadastro</Text>
      <Text style={styles.rotulo}>Nome</Text>
      <TextInput placeholderTextColor="#8A8A8A" style={styles.input} placeholder="Seu nome" value={nome} onChangeText={setNome} />
      <Text style={styles.rotulo}>Email</Text>
      <TextInput placeholderTextColor="#8A8A8A" style={styles.input} placeholder="seuemail@exemplo.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Text style={styles.rotulo}>Senha</Text>
      <CampoSenha placeholder="Crie uma senha" value={senha} onChangeText={setSenha} />
      <TouchableOpacity style={styles.button} onPress={handleCadastro}>
        <Text style={styles.buttonText}>Cadastrar</Text>
      </TouchableOpacity>
    </TelaComTeclado>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#fff', justifyContent: 'center', padding: 20 },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 30, textAlign: 'center' },
  rotulo: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6 },
  input: { backgroundColor: '#fff', color: '#111', borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 15, marginBottom: 15, fontSize: 16 },
  button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});