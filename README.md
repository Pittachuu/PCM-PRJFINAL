# PCM-ProjetoFinal

Site: https://pittachuu.github.io/PCM-PRJFINAL/audio_dashboard_53912_53797/index.html#

<h3> Projeto Final da cadeira Produção de Conteúdos Multimédia. <br>
  ISEL Curso LEIM. </h3> <br>

## Trabalho realizado por: <br>

Eduardo Navalho <br>
Gabriel Siopa <br>
ISEL, 2026

---

Algumas das seguintes partes foram geradas por IA (como este README).

# Guess the Sound — Audio Content Dashboard

Jogo de adivinhar sons, feito como dashboard em Quarto. O utilizador ouve um som, vê a waveform e escolhe a opção certa, enquanto uma cidade desenhada num `<canvas>` reage ao áudio. Os resultados alimentam gráficos que se atualizam a cada resposta. Cada jogo tem 6 perguntas, sorteadas de um banco de 20 sons organizados em cinco categorias (Animais, Veículos, Natureza, Casa e Música). Foi desenvolvido em JavaScript orientado a objetos, com a **Web Audio API** (análise do áudio) e **d3** (gráficos).

O projeto junta duas das opções sugeridas no enunciado: a **Opção B** (análise e visualização das propriedades do som) e a **Opção D** (experiência audio-visual interativa).

## 1. Instruções de instalação e uso

### Requisitos

- O [Quarto](https://quarto.org) instalado.
- Um browser (Chrome, Edge ou Firefox) com suporte para Web Audio API.
- Ligação à Internet, porque o Quarto carrega o `d3` (gráficos) e o Font Awesome (ícones) a partir de um CDN.

### Instalação

Não é preciso instalar mais nada. Basta descarregar o projeto e abrir a pasta `audio-dashboard/`.

1. Colocar os ficheiros de som em `assets/audio/` (ver a secção "Sons necessários" mais abaixo).
2. Abrir um terminal dentro da pasta do projeto e correr:
   ```bash
   quarto preview index.qmd
   ```
3. O browser abre sozinho com o dashboard.

**Não abrir o `index.html` diretamente** (duplo clique). O browser bloqueia a leitura do `questions.json` e dos sons nesse modo, por isso tem de ser através de um servidor, como o do `quarto preview`.

### Como usar

1. **Ouvir o som** com o botão de play (ou pausa). Clicar na waveform salta para esse ponto do som e o slider ajusta o volume.
2. **Escolher uma das 4 opções** e carregar em _Responder_. A opção certa fica a verde e a errada (se escolhida) a vermelho.
3. Carregar em _Seguinte_ para a pergunta seguinte. Cada jogo tem 6 perguntas. No fim aparecem a pontuação e os acertos, e _Jogar de novo_ recomeça com um novo sorteio de perguntas.
4. **Minimizar** o cartão com o botão no canto, para ver a cidade (clicar de novo para o mostrar).
5. **Adicionar um som próprio** com o botão _Adicionar o teu som_ (ficheiro de som, escolhido com o botão _Escolher ficheiro_, pergunta, 4 opções, opção certa e categoria).
6. Ver os gráficos na faixa de baixo e, na tab **Estatísticas**, os gráficos maiores.
7. Na tab **Como Jogar** está um resumo do jogo, das regras e a apresentação do grupo.

### Estrutura de pastas

```
audio-dashboard/
├── index.qmd                 # Dashboard (layout, células ojs e gráficos d3)
├── assets/
│   ├── css/
│   │   └── style.css         # Estilos do dashboard
│   ├── images/
│   │   └── favicon.png       # Logo e ícone da página
│   ├── js/                   # Uma classe por ficheiro
│   │   ├── App.js
│   │   ├── AudioProcessor.js
│   │   ├── CityCanvas.js
│   │   ├── QuestionCard.js
│   │   ├── GameManager.js
│   │   └── SoundForm.js
│   └── audio/                # Ficheiros de som das perguntas
├── data/
│   └── questions.json        # Perguntas e respostas (dados em JSON)
└── README.md
```

### Dados: `data/questions.json`

```json
{
  "categories": ["Animais", "Veículos", "Natureza", "Casa", "Música"],
  "questions": [
    {
      "id": 1,
      "category": "Animais",
      "audio": "assets/audio/cao.wav",
      "question": "Que animal é este?",
      "options": ["Cão", "Gato", "Cavalo", "Vaca"],
      "answer": 0
    }
  ]
}
```

- `category` tem de ser igual a um dos nomes de `categories`.
- `audio` é o caminho do som, a partir da pasta do projeto.
- `answer` é a posição da opção certa na lista `options`, a contar a partir de 0 (`0` é a primeira opção).

O ficheiro tem 20 perguntas, 4 por categoria. Em cada jogo, o `GameManager` escolhe ao acaso uma pergunta de cada categoria e mais uma de uma categoria à sorte (6 no total) e baralha-as.

Para acrescentar perguntas a uma das categorias existentes basta copiar um bloco e mudar os valores, sem mexer no código.

### Sons necessários

Ficheiros esperados em `assets/audio/`, com estes nomes:

| Ficheiro          | Categoria | Pergunta                                      |
| ----------------- | --------- | --------------------------------------------- |
| `cao.wav`         | Animais   | Que animal é este? (Cão)                      |
| `gato.wav`        | Animais   | Que animal é este? (Gato)                     |
| `cavalo.wav`      | Animais   | Que animal é este? (Cavalo)                   |
| `vaca.wav`        | Animais   | Que animal é este? (Vaca)                     |
| `motor.wav`       | Veículos  | Que veículo é este? (Mota)                    |
| `comboio.wav`     | Veículos  | Que veículo é este? (Comboio)                 |
| `aviao.wav`       | Veículos  | Que veículo é este? (Avião)                   |
| `barco.wav`       | Veículos  | Que veículo é este? (Barco)                   |
| `chuva.wav`       | Natureza  | Que som da natureza é este? (Chuva)           |
| `vento.wav`       | Natureza  | Que som da natureza é este? (Vento)           |
| `trovao.wav`      | Natureza  | Que som da natureza é este? (Trovão)          |
| `mar.wav`         | Natureza  | Que som da natureza é este? (Mar)             |
| `campainha.wav`   | Casa      | Que som de casa é este? (Campainha)           |
| `telefone.wav`    | Casa      | Que som de casa é este? (Telefone)            |
| `despertador.wav` | Casa      | Que som de casa é este? (Despertador)         |
| `microondas.wav`  | Casa      | Que som de casa é este? (Micro-ondas)         |
| `musica1.wav`     | Música    | Que autor toca esta música? (Michael Jackson) |
| `musica2.wav`     | Música    | Que autor toca esta música? (LadyGaga)        |
| `musica3.wav`     | Música    | Que autor toca esta música? (Drake)           |
| `musica4.wav`     | Música    | Que autor toca esta música? (Bruno Mars)      |

Se a waveform aparecer como uma linha plana, o ficheiro de som não foi encontrado: confirmar o nome em `assets/audio/` e a consola do browser.

## 2. Funcionalidades implementadas

**Integração de áudio**

- Os sons são carregados pelo caminho indicado no `questions.json`, ou escolhidos pelo utilizador no formulário.
- O `AudioProcessor` (baseado no do TP3) decodifica o som (`decodeAudioData`) e toca-o com um `BufferSource`. Como este só toca uma vez, a pausa guarda a posição do som e o `play` e o "saltar" criam um novo `BufferSource` a partir dela.
- O `AnalyserNode` (`fftSize = 2048`) analisa o som em cada frame, e o `AudioProcessor` calcula:
  - o nível dos **graves** (até 250 Hz), dos **médios** (de 250 Hz a 2000 Hz) e dos **agudos** (de 2000 Hz a 8000 Hz);
  - o **volume geral** (valor RMS da forma de onda), com o `calculateAudioLevel`.
- Para a waveform do cartão, o som é dividido em 120 blocos e guarda-se o pico de cada um. Os valores são normalizados para o maior pico ser 1.

**Visualização e análise**

- **Cidade no canvas:** o céu, a lua, 3 camadas de prédios com janelas, luzes de aviso nos telhados e um rio com reflexos coloridos. Cada nível do áudio mexe numa parte:
  - graves: os prédios "pulsam" em altura (mais nos da frente) e o horizonte ganha tons de rosa;
  - médios: acendem janelas de várias cores (cada janela tem um limiar aleatório e acende com uma transição suave) e o horizonte ganha tons azul-esverdeados;
  - agudos: as estrelas brilham mais e o horizonte ganha tons de azul;
  - volume geral: aumenta o halo da lua e faz ondular os reflexos na água.
  - A propriedade `intensity` do `CityCanvas` (0 a 1) controla a força da reação ao som.
- **Cartão da pergunta:** waveform com a parte já tocada mais clara, play/pausa, volume e clique na waveform para saltar para esse ponto do som. Um botão permite **minimizar** o cartão para se ver a cidade.
- **Tab "Jogo"** (faixa de baixo): progresso (linha), acertos vs erros (donut), categorias (barras) e estatísticas.
- **Tab "Estatísticas":** pontuação acumulada (área), tempo por pergunta (barras), desempenho por categoria (radar) e distribuição dos tempos (histograma).
- Todos os gráficos são feitos com `d3` em células `ojs` e atualizam-se sozinhos a cada resposta (variável `mutable results`).

**Regras do jogo**

- Cada pergunta tem um som e 4 opções.
- Cada jogo tem 6 perguntas: uma de cada uma das 5 categorias e uma extra de uma categoria escolhida ao acaso, por ordem aleatória. Com _Jogar de novo_ o sorteio repete-se.
- Resposta certa: **10 pontos**, mais **5 pontos** se for dada em menos de 5 segundos. Resposta errada: 0 pontos.
- No fim aparecem a pontuação e os acertos (sem a linha do som), e é possível jogar de novo.
- Os cartões mostram pontuação, precisão, número da pergunta, categoria e o tempo a contar.

**Adicionar um som próprio**

O formulário recebe o ficheiro de som, a pergunta, as 4 opções, a opção certa e a categoria. O ficheiro é validado antes de ser aceite (tem de poder ser descodificado) e a pergunta entra no fim do jogo atual e, enquanto a página estiver aberta, no fim de todos os jogos seguintes. Os sons adicionados **só existem enquanto a página estiver aberta**: ficam num endereço temporário (`URL.createObjectURL`) e não são guardados em `data/`.

**Dashboard em Quarto**

- Três páginas (tabs): **Jogo**, **Estatísticas** e **Como Jogar** (resumo do jogo, regras e apresentação do grupo), e um footer.
- Tema `vapor` do Quarto, com logo e ícone da página.
- Design responsivo: no telemóvel as métricas passam para cima do cartão, os gráficos empilham-se e as tabs ficam num menu.

## 3. Arquitetura do projeto

### Classes e responsabilidades

| Classe           | Responsabilidade                                                                                               |
| ---------------- | -------------------------------------------------------------------------------------------------------------- |
| `App`            | Cria as outras classes e liga-as (como a `App` do TP3)                                                         |
| `AudioProcessor` | Decodifica, toca e analisa o som: frequências, forma de onda, volume, bandas e picos da waveform               |
| `CityCanvas`     | Desenha a cidade no canvas e fazê-la reagir ao áudio                                                           |
| `QuestionCard`   | Cartão da pergunta (waveform, play, volume, opções, minimizar), construído com `createElement` e `appendChild` |
| `GameManager`    | Lógica do jogo: sorteio das perguntas, pergunta atual, pontuação, tempo, sequência e resultados                |
| `SoundForm`      | Formulário para adicionar sons do utilizador                                                                   |

### Fluxo de dados

1. A célula `ojs` lê o `questions.json` (20 perguntas) e cria a `App`.
2. O `GameManager` sorteia as 6 perguntas do jogo e pede ao `QuestionCard` para mostrar a primeira, e o `QuestionCard` pede ao `AudioProcessor` para carregar o som.
3. A cada frame, o `CityCanvas` lê o `AudioProcessor` (bandas e volume) e desenha a cidade.
4. Quando o utilizador responde, o `GameManager` guarda o resultado em `results` e chama `onChange`.
5. O `onChange` copia os resultados para a variável `mutable results`, e as células `ojs` com os gráficos `d3` redesenham-se sozinhas.

## 4. Decisões de design

- **Cidade no canvas em vez de um visualizador clássico:** um espetro de barras mostra os mesmos números, mas uma cidade torna a ligação entre o som e a imagem mais fácil de perceber e de recordar.
- **Três bandas (graves, médios, agudos):** cada uma controla uma parte diferente da cidade, para se perceber o que o som está a fazer em vez de tudo piscar ao mesmo tempo.
- **Reação suave e com cores:** a propriedade `intensity` e a transição suave das janelas evitam uma cidade "cheia" demais, e as várias cores (janelas, estrelas, horizonte e reflexos) mostram em que banda está a energia do som.
- **Cartões de vidro por cima da cidade:** o fundo desfocado (`backdrop-filter`) mantém o texto legível sem esconder a animação, e o botão de minimizar deixa ver a cidade toda.
- **Classes separadas por responsabilidade** (como no WaveCanvas): o áudio, o desenho, o cartão, o jogo e o formulário não dependem de detalhes uns dos outros. O `GameManager` decide, o `QuestionCard` só desenha.
- **Gráficos com `d3` em células `ojs`** (como no dashboard das eleições): ao ligar os gráficos à variável `results`, não é preciso redesenhá-los à mão.
- **Perguntas em JSON:** as perguntas e os sons mudam sem mexer no código, desde que fiquem numa das categorias existentes.
- **6 perguntas sorteadas por jogo:** com 20 perguntas no banco, o jogo não é sempre igual e cada partida é curta, e todas as categorias aparecem sempre.
- **Página Como Jogar:** reúne as regras e a apresentação do grupo no próprio dashboard.
- **Sons do utilizador só na sessão:** evita guardar ficheiros e dados do utilizador no projeto.
- **Ícones do Font Awesome** (play, pausa, certo, volume, ...) em vez de símbolos de texto, que aparecem de forma diferente em cada sistema.

### Limitações

- Os sons adicionados pelo utilizador perdem-se ao fechar ou recarregar a página.
- Um som adicionado a meio do jogo entra no fim da fila de perguntas do jogo atual e dos seguintes.
- Desenvolvido e testado no Chromium (a base do Chrome e do Edge).

## Tecnologias

- **Quarto** (formato `dashboard`) e **Observable JS** (`ojs`)
- **d3** (gráficos)
- **Web Audio API** (análise do áudio) e **Canvas API** (cidade e waveform)
- **JavaScript** orientado a objetos
- **JSON** (perguntas e categorias)
- **Font Awesome** e **Bootstrap Icons** (ícones)
