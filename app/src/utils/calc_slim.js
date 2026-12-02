// Limite de exposição do público em geral, em densidade de potência (W/m²).
// ICNIRP 1998 (adotado pela Lei 11.934/2009 e pela Resolução Anatel 700/2018):
//   10 MHz  – 400 MHz : 2 W/m²
//   400 MHz – 2 GHz   : f/200 W/m²   (f em MHz)
//   2 GHz   – 300 GHz : 10 W/m²
// Parâmetro: frequência em MHz.
export function slim(freqMHz) {
    if (freqMHz === null || freqMHz === undefined || !isFinite(freqMHz) || freqMHz <= 0) {
        return null;
    }
    if (freqMHz < 400) {
        return 2;
    }
    if (freqMHz >= 2000) {
        return 10;
    }
    return freqMHz / 200;
}
