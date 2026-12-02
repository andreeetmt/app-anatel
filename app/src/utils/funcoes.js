import { dBm_to_w } from "./converter";
import { eirp } from "./calc_eirp";
import { slim } from "./calc_slim";
import { FAIXAS, FAIXA_ABAIXO, COR_INVALIDA } from "./faixas";

// Modelo de cálculo (campo distante, espaço livre, ganho máximo em todas as direções):
//   S_i(d) = EIRP_i / (4π d²)                      densidade de potência (W/m²)
//   TER    = Σ S_i / Slim_i                         taxa de exposição relativa (1 = 100% do limite)
// É uma estimativa conservadora: não usa o diagrama de radiação da antena (gaussiano.js),
// porque a base atual não traz azimute/tilt reais. Ver README.

const ALTURA_PESSOA_M = 1.5;   // altura de referência do ponto avaliado
const DISTANCIA_MINIMA_M = 1;  // abaixo disso o modelo de campo distante não vale

function numeroValido(n) {
    return typeof n === "number" && isFinite(n);
}

// Converte um registro bruto (linha do torres.json) em transmissor calculado.
// Só frequência, potência e ganho são obrigatórios para o cálculo.
// Retorna null se algum deles for inválido.
export function prepararTransmissor(dt) {
    const freqTx = parseFloat(dt.FreqTxMHz);
    const gtx = parseFloat(dt.GanhoAntena);
    const ptx = parseFloat(dt.PotenciaTransmissorWatts);

    if (!numeroValido(freqTx) || !numeroValido(gtx) || !numeroValido(ptx) || freqTx <= 0 || ptx <= 0) {
        return null;
    }

    const eirpDbm = eirp(ptx, gtx);       // potência em W -> EIRP em dBm
    const eirpW = dBm_to_w(eirpDbm);
    const vSlim = slim(freqTx);

    if (!numeroValido(eirpW) || !numeroValido(vSlim) || vSlim <= 0) {
        return null;
    }

    const altura = parseFloat(dt.AlturaAntena);

    return {
        freqTx,
        eirpW,
        vSlim,
        // EIRP/Slim já dividido por 4π: TER(d) = fator / d²
        fator: eirpW / vSlim / (4 * Math.PI),
        altura: numeroValido(altura) && altura > 0 ? altura : null,
    };
}

// Agrupa as linhas por local (lat/lon) e pré-calcula tudo o que não depende do clique.
// Deve ser chamada uma única vez, no carregamento.
export function prepararEstacoes(dados) {
    const porLocal = new Map();
    let ignorados = 0;

    for (const dt of dados) {
        const lat = parseFloat(dt.Latitude);
        const lon = parseFloat(dt.Longitude);
        const tx = prepararTransmissor(dt);

        if (!numeroValido(lat) || !numeroValido(lon) || !tx) {
            ignorados++;
            continue;
        }

        const chave = `${lat},${lon}`;
        let est = porLocal.get(chave);
        if (!est) {
            est = {
                chave,
                latitude: lat,
                longitude: lon,
                entidades: new Set(),
                numEstacoes: new Set(),
                endereco: dt.EnderecoEstacao,
                uf: dt.SiglaUf,
                transmissores: [],
                fatorTotal: 0,
            };
            porLocal.set(chave, est);
        }
        est.entidades.add(dt.NomeEntidade);
        est.numEstacoes.add(dt.NumEstacao);
        est.transmissores.push(tx);
        est.fatorTotal += tx.fator;
    }

    if (ignorados > 0) {
        console.warn(`${ignorados} registro(s) com dados inválidos foram ignorados no cálculo.`);
    }

    return Array.from(porLocal.values()).map(est => ({
        ...est,
        entidades: Array.from(est.entidades),
        numEstacoes: Array.from(est.numEstacoes),
        raioConformidade: raioParaTER(est.fatorTotal, 1),
    }));
}

// Distância horizontal entre dois pontos (m), fórmula de Haversine.
export function distanciaMetros(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const rad = Math.PI / 180;
    const dLat = (lat2 - lat1) * rad;
    const dLon = (lon2 - lon1) * rad;
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Estações dentro de raioM metros do ponto. Usa um filtro por retângulo antes do Haversine.
export function estacoesProximas(estacoes, lat, lon, raioM) {
    const dLat = raioM / 111320;
    const dLon = raioM / (111320 * Math.max(Math.cos(lat * Math.PI / 180), 0.01));
    const resultado = [];

    for (const est of estacoes) {
        if (Math.abs(est.latitude - lat) > dLat || Math.abs(est.longitude - lon) > dLon) continue;
        const d = distanciaMetros(lat, lon, est.latitude, est.longitude);
        if (d <= raioM) resultado.push({ ...est, distanciaHorizontal: d });
    }
    return resultado;
}

// Raio (m) em que a TER de um conjunto co-localizado cai para o valor "ter".
// Vem de TER(r) = fatorTotal / r²  =>  r = sqrt(fatorTotal / ter).
export function raioParaTER(fatorTotal, ter) {
    if (!numeroValido(fatorTotal) || fatorTotal <= 0 || ter <= 0) return 0;
    return Math.sqrt(fatorTotal / ter);
}

// TER a uma distância "raio" (m) de um conjunto de transmissores co-localizados.
export function TER(transmissores, raio) {
    const r = Math.max(raio, DISTANCIA_MINIMA_M);
    let soma = 0;
    for (const tx of transmissores) soma += tx.fator / (r * r);
    return soma;
}

// Exposição no ponto clicado: soma a contribuição de cada transmissor
// usando a distância real (3D, quando a altura da antena é conhecida) até o ponto.
export function exposicaoNoPonto(estacoes, lat, lon) {
    let total = 0;
    const contribuicoes = [];

    for (const est of estacoes) {
        const dh = est.distanciaHorizontal ?? distanciaMetros(lat, lon, est.latitude, est.longitude);
        let terEstacao = 0;

        for (const tx of est.transmissores) {
            const dv = tx.altura !== null ? Math.max(tx.altura - ALTURA_PESSOA_M, 0) : 0;
            const d = Math.max(Math.sqrt(dh * dh + dv * dv), DISTANCIA_MINIMA_M);
            terEstacao += tx.fator / (d * d);
        }

        total += terEstacao;
        contribuicoes.push({
            chave: est.chave,
            entidades: est.entidades,
            endereco: est.endereco,
            distancia: dh,
            ter: terEstacao,
        });
    }

    contribuicoes.sort((a, b) => b.ter - a.ter);
    return { ter: total, contribuicoes };
}

// Cor correspondente a um valor de TER.
export function corRaio(ter) {
    if (!numeroValido(ter)) return COR_INVALIDA;
    for (const faixa of FAIXAS) {
        if (ter > faixa.minimo) return faixa.cor;
    }
    return FAIXA_ABAIXO.cor;
}

// Anéis coloridos de UMA estação (só os transmissores dela).
// Cada anel tem como raio a borda EXTERNA da faixa, ou seja, a distância em que a TER
// cai até o limite inferior da faixa. Desenhando do maior para o menor, cada região
// fica com a cor da faixa a que realmente pertence.
export function alcanceTorre(estacao) {
    return FAIXAS
        .map(faixa => ({
            cor: faixa.cor,
            raio: raioParaTER(estacao.fatorTotal, faixa.minimo),
            ter_por: Math.round(faixa.minimo * 100),
        }))
        .filter(anel => anel.raio > 0);
}
