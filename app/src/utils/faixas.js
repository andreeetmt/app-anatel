// Faixas de cor da Taxa de Exposição Relativa (TER = Σ S/Slim).
// Fonte única: usada tanto no cálculo dos círculos quanto na legenda da tela.
// "minimo" é o limite inferior (exclusivo) da faixa, em fração (1 = 100% do limite).
export const FAIXAS = [
    { minimo: 1,    cor: [255, 0, 0, 0.8],     label: 'P > 100%' },
    { minimo: 0.5,  cor: [255, 69, 0, 0.8],    label: '50% < P ≤ 100%' },
    { minimo: 0.35, cor: [255, 140, 0, 0.8],   label: '35% < P ≤ 50%' },
    { minimo: 0.2,  cor: [255, 215, 0, 0.8],   label: '20% < P ≤ 35%' },
    { minimo: 0.15, cor: [173, 255, 47, 0.8],  label: '15% < P ≤ 20%' },
    { minimo: 0.08, cor: [50, 205, 50, 0.8],   label: '8% < P ≤ 15%' },
    { minimo: 0.04, cor: [0, 128, 0, 0.8],     label: '4% < P ≤ 8%' },
    { minimo: 0.02, cor: [0, 191, 255, 0.8],   label: '2% < P ≤ 4%' },
    { minimo: 0.01, cor: [30, 144, 255, 0.8],  label: '1% < P ≤ 2%' },
];

// Abaixo de 1%: não desenhado como círculo, mas usado para colorir o resultado no ponto.
export const FAIXA_ABAIXO = { minimo: 0, cor: [173, 216, 230, 0.8], label: 'P ≤ 1%' };

// Cor usada quando o valor não pode ser calculado.
export const COR_INVALIDA = [200, 200, 200, 0.5];
