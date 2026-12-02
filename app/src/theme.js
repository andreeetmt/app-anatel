// Identidade visual do app — cores tiradas da logo da Anatel.
export const cores = {
  primaria: '#1E4A8C',       // azul institucional
  primariaEscura: '#14325F',
  primariaClara: '#E8EEF8',
  verde: '#2E9E5B',
  amarelo: '#F5C518',
  vermelho: '#D93025',
  laranja: '#E8710A',
  texto: '#1F2933',
  textoSuave: '#52606D',
  borda: '#D9E2EC',
  fundo: '#F4F6FA',
  branco: '#FFFFFF',
};

export const raio = { p: 8, m: 12, g: 16 };

export const sombra = {
  elevation: 6,
  shadowColor: '#000',
  shadowOpacity: 0.15,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 3 },
};

// Situação da exposição para exibir ao usuário (TER em fração do limite)
export function situacao(ter) {
  if (!isFinite(ter)) return { texto: 'Sem dados', cor: cores.textoSuave, icone: 'help-circle-outline' };
  if (ter > 1) return { texto: 'Acima do limite', cor: cores.vermelho, icone: 'alert-octagon' };
  if (ter > 0.5) return { texto: 'Próximo do limite', cor: cores.laranja, icone: 'alert' };
  return { texto: 'Dentro do limite', cor: cores.verde, icone: 'check-circle' };
}
