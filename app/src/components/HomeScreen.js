import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { cores, raio, sombra } from '../theme';

const PASSOS = [
  { icone: 'map-search-outline', texto: 'Escolha a UF e o município' },
  { icone: 'gesture-tap', texto: 'Toque no mapa no ponto que quer avaliar' },
  { icone: 'radio-tower', texto: 'Veja as estações SMP em um raio de 5 km' },
  { icone: 'gauge', texto: 'Confira a exposição estimada em % do limite' },
];

const HomeScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.container}>
        <Image
          source={require('../assets/images/logo-anatel-horizontal.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        <View style={styles.faixaCores}>
          <View style={[styles.faixa, { backgroundColor: cores.primaria }]} />
          <View style={[styles.faixa, { backgroundColor: cores.amarelo }]} />
          <View style={[styles.faixa, { backgroundColor: cores.verde }]} />
        </View>

        <Text style={styles.titulo}>Exposição a Campos Eletromagnéticos</Text>
        <Text style={styles.subtitulo}>
          Estimativa da exposição humana a radiofrequência gerada por estações do
          Serviço Móvel Pessoal (SMP), comparada aos limites da Resolução Anatel nº 700/2018.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitulo}>Como funciona</Text>
          {PASSOS.map((p, i) => (
            <View key={p.icone} style={styles.passo}>
              <View style={styles.passoNumero}>
                <Text style={styles.passoNumeroTexto}>{i + 1}</Text>
              </View>
              <MaterialCommunityIcons name={p.icone} size={22} color={cores.primaria} style={styles.passoIcone} />
              <Text style={styles.passoTexto}>{p.texto}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={styles.botao}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Mapa')}
        >
          <MaterialCommunityIcons name="map-marker-radius" size={22} color={cores.branco} />
          <Text style={styles.botaoTexto}>Abrir o mapa</Text>
        </TouchableOpacity>

        <Text style={styles.rodape}>
          Valores teóricos e conservadores (espaço livre, ganho máximo da antena).
          Não substituem medição em campo.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  logo: {
    width: '70%',
    height: 70,
    alignSelf: 'center',
  },
  faixaCores: {
    flexDirection: 'row',
    alignSelf: 'center',
    marginVertical: 20,
  },
  faixa: {
    width: 28,
    height: 4,
    borderRadius: 2,
    marginHorizontal: 3,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: cores.primariaEscura,
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: 14,
    color: cores.textoSuave,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 24,
  },
  card: {
    backgroundColor: cores.branco,
    borderRadius: raio.g,
    padding: 18,
    ...sombra,
  },
  cardTitulo: {
    fontSize: 13,
    fontWeight: 'bold',
    color: cores.textoSuave,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  passo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  passoNumero: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: cores.primariaClara,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passoNumeroTexto: {
    fontSize: 12,
    fontWeight: 'bold',
    color: cores.primaria,
  },
  passoIcone: {
    marginHorizontal: 10,
  },
  passoTexto: {
    flex: 1,
    fontSize: 15,
    color: cores.texto,
  },
  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.primaria,
    borderRadius: raio.m,
    paddingVertical: 15,
    marginTop: 28,
    ...sombra,
  },
  botaoTexto: {
    color: cores.branco,
    fontSize: 17,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  rodape: {
    fontSize: 12,
    color: cores.textoSuave,
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 17,
  },
});

export default HomeScreen;
