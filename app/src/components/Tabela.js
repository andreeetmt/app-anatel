import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { FAIXAS, FAIXA_ABAIXO } from '../utils/faixas';
import { corRaio } from '../utils/funcoes';

const formatarPct = (ter) => {
  const pct = ter * 100;
  if (pct >= 10) return `${pct.toFixed(0)}%`;
  if (pct >= 0.1) return `${pct.toFixed(1)}%`;
  return `${pct.toFixed(3)}%`;
};

const Tabela = ({ exposicao, totalEstacoes = 0 }) => {
  const legenda = [...FAIXAS, FAIXA_ABAIXO];

  return (
    <View style={styles.legendContainer}>
      {exposicao && (
        <View style={styles.resultado}>
          <Text style={styles.legendTitle}>Exposição no ponto</Text>
          <View style={styles.legendRow}>
            <View style={[styles.colorBox, { backgroundColor: `rgba(${corRaio(exposicao.ter)})` }]} />
            <Text style={styles.valor}>{formatarPct(exposicao.ter)} do limite</Text>
          </View>
          <Text style={styles.legendText}>
            {totalEstacoes} estação(ões) num raio de 5 km
          </Text>
          {exposicao.contribuicoes.slice(0, 3).map(c => (
            <Text key={c.chave} style={styles.detalhe} numberOfLines={1}>
              • {c.entidades.join('/')}: {formatarPct(c.ter)} ({Math.round(c.distancia)} m)
            </Text>
          ))}
        </View>
      )}

      <Text style={styles.legendTitle}>Porcentagem TER</Text>
      <ScrollView style={styles.lista}>
        {legenda.map(item => (
          <View key={item.label} style={styles.legendRow}>
            <View style={[styles.colorBox, { backgroundColor: `rgba(${item.cor})` }]} />
            <Text style={styles.legendText}>{item.label}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  legendContainer: {
    maxWidth: 260,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 255, 0.5)',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  resultado: {
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 255, 0.3)',
  },
  lista: {
    maxHeight: 160,
  },
  legendTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  colorBox: {
    width: 24,
    height: 24,
    marginRight: 6,
  },
  valor: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  legendText: {
    fontSize: 13,
  },
  detalhe: {
    fontSize: 12,
    color: '#333',
  },
});

export default Tabela;
