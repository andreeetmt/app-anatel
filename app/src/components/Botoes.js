import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Keyboard,
  Platform,
} from 'react-native';
import dados from '../data/UF-MUNICIPIO.json';

const MAX_SUGESTOES = 30;

// Remove acentos e padroniza para comparação ("Brasília " -> "BRASILIA")
const normalizar = (texto) =>
  (texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().trim();

// Pré-processa a lista de municípios uma única vez
const MUNICIPIOS = dados.map(entry => ({
  uf: entry.SIGLA_UF.toUpperCase(),
  nome: entry.NOME_MUNICIPIO,
  nomeNorm: normalizar(entry.NOME_MUNICIPIO),
  latitude: parseFloat(entry.Latitude),
  longitude: parseFloat(entry.Longitude),
}));
const UFS = Array.from(new Set(MUNICIPIOS.map(m => m.uf))).sort();

const Botoes = ({ updateMapRegion, resetMapRegion, isSearching, setIsSearching, setShowMarkers, setShowCircles }) => {
  const [uf, setUf] = useState('');
  const [municipio, setMunicipio] = useState('');
  const [campoAtivo, setCampoAtivo] = useState(null); // 'uf' | 'municipio' | null
  const [erro, setErro] = useState('');
  const municipioRef = useRef(null);
  const [alturaTeclado, setAlturaTeclado] = useState(0);

  // Sobe o cartão acima do teclado (Android e iOS). O KeyboardAvoidingView não
  // funciona no Android do Expo Go 53 (tela edge-to-edge), por isso medimos o teclado.
  useEffect(() => {
    const evMostra = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const evEsconde = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const s1 = Keyboard.addListener(evMostra, e => setAlturaTeclado(e.endCoordinates.height));
    const s2 = Keyboard.addListener(evEsconde, () => setAlturaTeclado(0));
    return () => { s1.remove(); s2.remove(); };
  }, []);

  const ufValida = UFS.includes(uf);

  const sugestoes = useMemo(() => {
    if (campoAtivo === 'uf') {
      return uf ? UFS.filter(u => u.startsWith(uf)) : UFS;
    }
    if (campoAtivo === 'municipio' && ufValida) {
      const busca = normalizar(municipio);
      const daUf = MUNICIPIOS.filter(m => m.uf === uf);
      if (!busca) return daUf.slice(0, MAX_SUGESTOES);
      // primeiro os que começam com o texto, depois os que contêm
      const comeca = daUf.filter(m => m.nomeNorm.startsWith(busca));
      const contem = daUf.filter(m => !m.nomeNorm.startsWith(busca) && m.nomeNorm.includes(busca));
      return [...comeca, ...contem].slice(0, MAX_SUGESTOES);
    }
    return [];
  }, [campoAtivo, uf, municipio, ufValida]);

  const irPara = (mun) => {
    Keyboard.dismiss();
    setCampoAtivo(null);
    setErro('');
    setMunicipio(mun.nome);
    updateMapRegion({
      latitude: mun.latitude,
      longitude: mun.longitude,
      latitudeDelta: 0.1,
      longitudeDelta: 0.1,
    });
    setShowMarkers(true);
    setShowCircles(true);
    setIsSearching(true);
  };

  const handleUfChange = (text) => {
    const ufTexto = text.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
    setUf(ufTexto);
    setMunicipio(''); // trocar de UF invalida o município digitado
    setErro('');
    // UF completa e válida: já passa para o campo de município
    if (UFS.includes(ufTexto)) municipioRef.current?.focus();
  };

  const selecionarUf = (sigla) => {
    setUf(sigla);
    setMunicipio('');
    setErro('');
    municipioRef.current?.focus();
  };

  const handleBuscar = () => {
    if (!ufValida) {
      setErro('Escolha uma UF válida (ex.: DF).');
      return;
    }
    const busca = normalizar(municipio);
    const encontrado =
      MUNICIPIOS.find(m => m.uf === uf && m.nomeNorm === busca) ||
      (sugestoes.length === 1 ? sugestoes[0] : null);

    if (!encontrado) {
      setErro(busca ? `Município não encontrado em ${uf}.` : 'Digite ou escolha um município.');
      return;
    }
    irPara(encontrado);
  };

  const handleOutroMunicipio = () => {
    setIsSearching(false);
    resetMapRegion();
    setUf('');
    setMunicipio('');
    setErro('');
    setCampoAtivo(null);
  };

  if (isSearching) {
    return (
      <View style={styles.container} pointerEvents="box-none">
        <View style={styles.card}>
          <Text style={styles.dica}>
            {municipio} - {uf} · toque no mapa para analisar um ponto
          </Text>
          <TouchableOpacity style={styles.button} onPress={handleOutroMunicipio}>
            <Text style={styles.buttonText}>Selecionar outro município</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { bottom: alturaTeclado }]} pointerEvents="box-none">
      <View style={styles.card}>
        {/* Sugestões ficam DENTRO do card (não flutuando fora dele), senão o Android
            não registra o toque. keyboardShouldPersistTaps evita que o primeiro toque
            só feche o teclado. */}
        {sugestoes.length > 0 && (
          <FlatList
            data={sugestoes}
            keyExtractor={(item) => (typeof item === 'string' ? item : `${item.uf}_${item.nome}`)}
            keyboardShouldPersistTaps="handled"
            style={styles.suggestionsList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.suggestionItem}
                onPress={() => (typeof item === 'string' ? selecionarUf(item) : irPara(item))}
              >
                <Text style={styles.suggestionText}>
                  {typeof item === 'string' ? item : item.nome}
                </Text>
              </TouchableOpacity>
            )}
          />
        )}

        {!!erro && <Text style={styles.erro}>{erro}</Text>}

        <View style={styles.row}>
          <TextInput
            style={[styles.input, styles.inputUf, campoAtivo === 'uf' && styles.inputAtivo]}
            placeholder="UF"
            placeholderTextColor="#888"
            value={uf}
            onChangeText={handleUfChange}
            onFocus={() => setCampoAtivo('uf')}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={2}
          />
          <TextInput
            style={[styles.input, styles.inputMunicipio, campoAtivo === 'municipio' && styles.inputAtivo]}
            placeholder={ufValida ? 'Município' : 'Escolha a UF primeiro'}
            placeholderTextColor="#888"
            ref={municipioRef}
            value={municipio}
            onChangeText={(t) => { setMunicipio(t); setErro(''); }}
            onFocus={() => setCampoAtivo('municipio')}
            onSubmitEditing={handleBuscar}
            returnKeyType="search"
            autoCorrect={false}
          />
          <TouchableOpacity style={styles.button} onPress={handleBuscar}>
            <Text style={styles.buttonText}>Buscar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderRadius: 10,
    padding: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    height: 44,
    borderColor: '#bbb',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
    color: '#000',
    marginRight: 8,
  },
  inputUf: {
    width: 64,
    textAlign: 'center',
  },
  inputMunicipio: {
    flex: 1,
  },
  inputAtivo: {
    borderColor: '#1a3c6e',
    borderWidth: 2,
  },
  suggestionsList: {
    maxHeight: 220,
    marginBottom: 8,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 6,
  },
  suggestionItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ddd',
  },
  suggestionText: {
    color: '#000',
    fontSize: 15,
  },
  erro: {
    color: '#c00',
    marginBottom: 6,
  },
  dica: {
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  button: {
    backgroundColor: 'rgb(250, 200, 0)',
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#1a1a1a',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default Botoes;
