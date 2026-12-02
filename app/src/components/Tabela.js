import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FAIXAS, FAIXA_ABAIXO } from '../utils/faixas';
import { cores, raio, sombra, situacao } from '../theme';

const formatarPct = (ter) => {
  const pct = ter * 100;
  if (pct >= 10) return `${pct.toFixed(0)}%`;
  if (pct >= 0.1) return `${pct.toFixed(1)}%`;
  if (pct >= 0.001) return `${pct.toFixed(3)}%`;
  return '< 0,001%';
};

const formatarDistancia = (m) => (m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`);

// Cartão de resultado (topo do mapa) + legenda recolhível
const Tabela = ({ exposicao, totalEstacoes = 0, raioBuscaKm = 5 }) => {
  const [legendaAberta, setLegendaAberta] = useState(false);
  const legenda = [...FAIXAS, FAIXA_ABAIXO];

  if (!exposicao) return null;

  const sit = situacao(exposicao.ter);
  // barra de progresso: até 100% do limite (acima disso fica cheia)
  const progresso = Math.min(Math.max(exposicao.ter, 0), 1);

  return (
    <View style={styles.card}>
      <View style={styles.topo}>
        <View style={{ flex: 1 }}>
          <Text style={styles.rotulo}>EXPOSIÇÃO ESTIMADA NO PONTO</Text>
          <Text style={[styles.valor, { color: sit.cor }]}>
            {formatarPct(exposicao.ter)}
            <Text style={styles.valorUnidade}> do limite</Text>
          </Text>
        </View>
        <View style={[styles.chip, { backgroundColor: sit.cor + '1A', borderColor: sit.cor }]}>
          <MaterialCommunityIcons name={sit.icone} size={14} color={sit.cor} />
          <Text style={[styles.chipTexto, { color: sit.cor }]}>{sit.texto}</Text>
        </View>
      </View>

      <View style={styles.barraFundo}>
        <View style={[styles.barra, { width: `${progresso * 100}%`, backgroundColor: sit.cor }]} />
      </View>

      <Text style={styles.info}>
        <MaterialCommunityIcons name="radio-tower" size={13} color={cores.textoSuave} />{' '}
        {totalEstacoes} {totalEstacoes === 1 ? 'estação' : 'estações'} em {raioBuscaKm} km
        {exposicao.contribuicoes.length > 0 ? ' · maiores contribuições:' : ''}
      </Text>

      {exposicao.contribuicoes.slice(0, 3).map(c => (
        <View key={c.chave} style={styles.linha}>
          <Text style={styles.linhaNome} numberOfLines={1}>{c.entidades.join(' / ')}</Text>
          <Text style={styles.linhaDist}>{formatarDistancia(c.distancia)}</Text>
          <Text style={styles.linhaValor}>{formatarPct(c.ter)}</Text>
        </View>
      ))}

      <TouchableOpacity style={styles.botaoLegenda} onPress={() => setLegendaAberta(v => !v)}>
        <Text style={styles.botaoLegendaTexto}>
          {legendaAberta ? 'Ocultar legenda' : 'Legenda dos anéis'}
        </Text>
        <MaterialCommunityIcons
          name={legendaAberta ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={cores.primaria}
        />
      </TouchableOpacity>

      {legendaAberta && (
        <View style={styles.legenda}>
          {legenda.map(item => (
            <View key={item.label} style={styles.legendaItem}>
              <View style={[styles.legendaCor, { backgroundColor: `rgba(${item.cor})` }]} />
              <Text style={styles.legendaTexto}>{item.label}</Text>
            </View>
          ))}
          <View style={styles.legendaItem}>
            <View style={[styles.legendaCor, styles.legendaBusca]} />
            <Text style={styles.legendaTexto}>Área de busca</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: cores.branco,
    borderRadius: raio.m,
    padding: 14,
    ...sombra,
  },
  topo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  rotulo: {
    fontSize: 11,
    fontWeight: 'bold',
    color: cores.textoSuave,
    letterSpacing: 0.6,
  },
  valor: {
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 2,
  },
  valorUnidade: {
    fontSize: 14,
    fontWeight: 'normal',
    color: cores.textoSuave,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  chipTexto: {
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  barraFundo: {
    height: 6,
    borderRadius: 3,
    backgroundColor: cores.borda,
    marginTop: 8,
    marginBottom: 10,
    overflow: 'hidden',
  },
  barra: {
    height: 6,
    borderRadius: 3,
  },
  info: {
    fontSize: 12,
    color: cores.textoSuave,
    marginBottom: 4,
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
  },
  linhaNome: {
    flex: 1,
    fontSize: 13,
    color: cores.texto,
  },
  linhaDist: {
    fontSize: 12,
    color: cores.textoSuave,
    width: 60,
    textAlign: 'right',
  },
  linhaValor: {
    fontSize: 13,
    fontWeight: 'bold',
    color: cores.texto,
    width: 70,
    textAlign: 'right',
  },
  botaoLegenda: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: cores.borda,
  },
  botaoLegendaTexto: {
    color: cores.primaria,
    fontWeight: 'bold',
    fontSize: 13,
    marginRight: 2,
  },
  legenda: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  legendaItem: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
  },
  legendaCor: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 6,
  },
  legendaBusca: {
    backgroundColor: 'rgba(30,74,140,0.06)',
    borderWidth: 1.5,
    borderColor: 'rgba(30,74,140,0.6)',
  },
  legendaTexto: {
    fontSize: 12,
    color: cores.texto,
  },
});

export default Tabela;
