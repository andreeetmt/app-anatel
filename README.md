# Projeto de Aplicativo de Exposição a Campo Eletromagnético

Aplicativo desenvolvido em **React Native** para cálculo da exposição humana a campos eletromagnéticos. O sistema utiliza mapas interativos para exibir torres de telecomunicações, calcular suas áreas de cobertura e estimar a exposição em um ponto selecionado pelo usuário.

---

# Funcionalidades

- 📍 Exibição de torres de telecomunicações em mapa interativo.
- 🎯 Seleção de um ponto no mapa para análise.
- 📡 Identificação das torres próximas ao ponto selecionado.
- ⭕ Visualização das áreas de alcance das torres.
- 📊 Exibição de uma tabela com informações das torres encontradas.
- ⚡ Cálculo da exposição a campos eletromagnéticos no local escolhido.

---

# Tecnologias Utilizadas

- React Native
- Expo SDK 53
- TypeScript
- React Native Maps
- React Navigation

---

# Pré-requisitos

Antes de iniciar, você precisará apenas de:

- Uma conta no GitHub.
- Uma conta na Expo.
- O aplicativo **Expo Go (SDK 53)** instalado em seu celular.

> **Importante:** Este projeto foi desenvolvido para ser executado no **GitHub Codespaces**. Não é necessário instalar Node.js, npm ou qualquer dependência localmente no até a atual versão.

---

# Executando o projeto

1. Faça um **Fork** deste repositório.

2. Abra o seu fork utilizando o **GitHub Codespaces**.

3. No terminal do Codespaces, acesse a pasta do projeto:

```bash
cd app
```

4. Instale as dependências:

```bash
npm install
```

5. Inicie o servidor utilizando o modo **Tunnel**:

```bash
npx expo start --tunnel
```

> **O parâmetro `--tunnel` é obrigatório**, pois permite que o Expo Go no celular encontre o servidor executado dentro do Codespaces.

6. Abra o **Expo Go** no celular.

7. Faça login com a mesma conta Expo utilizada no projeto (caso necessário).

8. Escaneie o QR Code exibido no terminal ou na interface do Expo.

---

# Como utilizar

1. Abra o aplicativo no Expo Go.
2. Navegue pelo mapa.
3. Toque em qualquer ponto para realizar uma análise.
4. O aplicativo exibirá:
   - As torres próximas;
   - Os círculos de alcance;
   - A tabela com as informações das torres;
   - O cálculo da exposição aos campos eletromagnéticos.

---

# Modelo de cálculo

O cálculo fica em `app/src/utils/funcoes.js`:

- **EIRP** de cada transmissor: `Ptx (dBm) + Ganho (dBi)`, convertida para W.
- **Limite** (`calc_slim.js`, ICNIRP 1998 / Res. Anatel 700/2018, público em geral): 2 W/m² abaixo de 400 MHz, `f/200` entre 400 MHz e 2 GHz e 10 W/m² acima de 2 GHz.
- **Exposição no ponto clicado**: `TER = Σ EIRPᵢ / (4π·dᵢ²·Slimᵢ)`, somando as estações num raio de 5 km. dᵢ é a distância real de cada antena até o ponto (3D quando `AlturaAntena` existe na base, com a pessoa a 1,5 m do chão).
- **Anéis coloridos**: calculados para cada estação, só com os transmissores dela. O raio de cada anel é a distância em que a TER cai até o limite inferior da faixa: `r = √(Σ EIRP/Slim / (4π·TER))`.

Limitações conhecidas (a estimativa é conservadora): espaço livre e campo distante, sem reflexão no solo e sem diagrama de radiação da antena (`gaussiano.js` está pronto, mas só faz sentido com azimute e tilt reais na base).

---

# Base de dados (`torres.json`)

O arquivo é gerado a partir da base de licenciamento da Anatel:

```bash
python scripts/gerar_torres.py caminho/da/base.csv            # Brasil inteiro
python scripts/gerar_torres.py caminho/da/base.csv --uf DF    # só uma UF
```

O script mantém os valores reais de potência, ganho, azimute e altura, remove linhas duplicadas e informa o que foi descartado.

---

# Licença

Este projeto foi desenvolvido para a Agência Nacional de Telecomunicações e conta com o trabalho de diversos estagiários.
