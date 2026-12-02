"""
Gera app/src/data/torres.json a partir da base de licenciamento de estações da Anatel
(o CSV exportado do Mosaico / Dados Abertos, com colunas como NumEstacao, FreqTxMHz,
PotenciaTransmissorWatts, GanhoAntena, Azimute, AlturaAntena...).

Uso:
    python scripts/gerar_torres.py caminho/da/base.csv
    python scripts/gerar_torres.py base.csv --uf DF --saida app/src/data/torres.json

O que o script faz:
  * mantém os valores REAIS de potência, ganho, azimute, tilt e altura de cada linha
    (a versão anterior do torres.json tinha 40 W / 15 dBi / azimute 0 em todas as linhas);
  * usa a base inteira (sem cortar em 2.000 linhas por UF), ou só as UFs pedidas;
  * remove linhas exatamente repetidas (mesma estação, frequência, emissão, azimute,
    potência, ganho, tilt e altura), que somariam a mesma emissão mais de uma vez;
  * descarta linhas sem frequência, potência, ganho ou coordenadas válidas;
  * imprime um resumo do que foi descartado.
"""

import argparse
import csv
import json
import sys
from collections import Counter

CAMPOS_TEXTO = ["NomeEntidade", "NumEstacao", "EnderecoEstacao", "EndComplemento",
                "SiglaUf", "Tecnologia", "DesignacaoEmissao"]
CAMPOS_NUM = ["FreqTxMHz", "Latitude", "Longitude", "GanhoAntena", "PotenciaTransmissorWatts",
              "Azimute", "AnguloMeiaPotenciaAntena", "AnguloElevacao", "AlturaAntena"]
OBRIGATORIOS = ["FreqTxMHz", "Latitude", "Longitude", "GanhoAntena", "PotenciaTransmissorWatts"]
CHAVE_DUPLICATA = ["NumEstacao", "FreqTxMHz", "DesignacaoEmissao", "Azimute",
                   "PotenciaTransmissorWatts", "GanhoAntena", "AnguloElevacao",
                   "AlturaAntena", "Latitude", "Longitude"]


def numero(valor):
    if valor is None:
        return None
    texto = str(valor).strip().replace(",", ".")
    if texto in ("", "-", "null", "None"):
        return None
    try:
        n = float(texto)
    except ValueError:
        return None
    return n if n == n and abs(n) != float("inf") else None


def abrir_csv(caminho):
    for codificacao in ("utf-8-sig", "latin-1"):
        try:
            with open(caminho, encoding=codificacao, newline="") as f:
                amostra = f.read(20000)
            break
        except UnicodeDecodeError:
            continue
    separador = csv.Sniffer().sniff(amostra, delimiters=",;\t|").delimiter
    f = open(caminho, encoding=codificacao, newline="")
    return f, csv.DictReader(f, delimiter=separador)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("csv", help="base de estações da Anatel (CSV)")
    ap.add_argument("--saida", default="app/src/data/torres.json")
    ap.add_argument("--uf", nargs="*", help="filtra uma ou mais UFs (ex.: --uf DF GO)")
    args = ap.parse_args()

    ufs = {u.upper() for u in args.uf} if args.uf else None
    descartes = Counter()
    vistos = set()
    saida = []

    arquivo, leitor = abrir_csv(args.csv)
    faltando = [c for c in OBRIGATORIOS if c not in (leitor.fieldnames or [])]
    if faltando:
        sys.exit(f"Colunas obrigatórias ausentes no CSV: {faltando}")

    with arquivo:
        for linha in leitor:
            if ufs and (linha.get("SiglaUf") or "").upper() not in ufs:
                continue

            reg = {c: (linha.get(c) or None) for c in CAMPOS_TEXTO}
            for c in CAMPOS_NUM:
                reg[c] = numero(linha.get(c))

            invalido = next((c for c in OBRIGATORIOS if reg[c] is None), None)
            if invalido:
                descartes[f"{invalido} vazio/inválido"] += 1
                continue
            if reg["FreqTxMHz"] <= 0 or reg["PotenciaTransmissorWatts"] <= 0:
                descartes["frequência ou potência <= 0"] += 1
                continue

            chave = tuple(reg.get(c) for c in CHAVE_DUPLICATA)
            if chave in vistos:
                descartes["linha duplicada"] += 1
                continue
            vistos.add(chave)
            saida.append(reg)

    with open(args.saida, "w", encoding="utf-8") as f:
        json.dump(saida, f, ensure_ascii=False, separators=(",", ":"))

    print(f"{len(saida)} linhas gravadas em {args.saida}")
    for motivo, n in descartes.most_common():
        print(f"  descartadas ({motivo}): {n}")
    potencias = Counter(r["PotenciaTransmissorWatts"] for r in saida)
    if len(saida) > 100 and len(potencias) == 1:
        print("  ATENÇÃO: todas as linhas têm a mesma potência — confira se a base veio com valores reais.")


if __name__ == "__main__":
    main()
