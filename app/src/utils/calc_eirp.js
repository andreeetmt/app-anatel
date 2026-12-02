// EIRP em dBm a partir da potência do transmissor (em WATTS) e do ganho da antena (dBi).
// Atenção: o primeiro parâmetro é em W, não em dBm. A conversão é feita aqui dentro.
export function eirp(ptxWatts, gtxDbi) {
  if (!isFinite(ptxWatts) || ptxWatts <= 0 || !isFinite(gtxDbi)) {
    return null;
  }
  const ptxDbm = 10 * Math.log10(ptxWatts * 1000);
  return ptxDbm + gtxDbi;
}
