// Gestão do cartão da pergunta
class QuestionCard {
    constructor(container, audioProcessor) {
        this.container = container;
        this.audioProcessor = audioProcessor;

        this.question = null;
        this.selected = null;
        this.answered = false;
        this.lastPlaying = null;

        // Funções definidas pelo GameManager
        this.onAnswer = null;
        this.onNext = null;

        this.createCard();
        this.setupEventListeners();
        this.setupAudioLevels();
    }

    createCard() {
        this.container.innerHTML = '';

        this.card = document.createElement('div');
        this.card.className = 'question-card';

        this.minimizeButton = document.createElement('button');
        this.minimizeButton.type = 'button';
        this.minimizeButton.className = 'minimize-btn';
        this.minimizeButton.title = 'Esconder a pergunta';
        this.minimizeButton.setAttribute('aria-label', 'Esconder a pergunta');

        this.minimizeIcon = document.createElement('i');
        this.minimizeIcon.className = 'fa-solid fa-minus';

        this.minimizeText = document.createElement('span');

        this.minimizeButton.appendChild(this.minimizeIcon);
        this.minimizeButton.appendChild(this.minimizeText);

        this.content = document.createElement('div');
        this.content.className = 'question-content';

        this.questionText = document.createElement('h2');
        this.questionText.className = 'question-text';

        this.optionsBox = document.createElement('div');
        this.optionsBox.className = 'options-list';

        this.answerButton = document.createElement('button');
        this.answerButton.type = 'button';
        this.answerButton.className = 'answer-btn';
        this.answerButton.disabled = true;
        this.setAnswerButton('fa-check', 'Responder');

        this.content.appendChild(this.createPlayer());
        this.content.appendChild(this.questionText);
        this.content.appendChild(this.optionsBox);
        this.content.appendChild(this.answerButton);

        this.card.appendChild(this.minimizeButton);
        this.card.appendChild(this.content);
        this.container.appendChild(this.card);
    }

    // Linha do som waveform, play e volume
    createPlayer() {
        const container = document.createElement('div');
        container.className = 'audio-player';

        this.waveCanvas = document.createElement('canvas');
        this.waveCanvas.className = 'wave-canvas';
        this.waveCtx = this.waveCanvas.getContext('2d');

        this.playButton = document.createElement('button');
        this.playButton.type = 'button';
        this.playButton.className = 'play-btn';
        this.playButton.title = 'Tocar';

        this.playIcon = document.createElement('i');
        this.playIcon.className = 'fa-solid fa-play';
        this.playButton.appendChild(this.playIcon);

        const volumeIcon = document.createElement('i');
        volumeIcon.className = 'fa-solid fa-volume-high volume-icon';

        this.volumeSlider = document.createElement('input');
        this.volumeSlider.type = 'range';
        this.volumeSlider.className = 'volume-slider';
        this.volumeSlider.min = 0;
        this.volumeSlider.max = 1;
        this.volumeSlider.step = 0.01;
        this.volumeSlider.value = this.audioProcessor.volume;

        container.appendChild(this.waveCanvas);
        container.appendChild(this.playButton);
        container.appendChild(volumeIcon);
        container.appendChild(this.volumeSlider);

        return container;
    }

    createOptionButton(text, index) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'option-btn';
        button.textContent = text;

        button.addEventListener('click', () => {
            this.selectOption(index);
        });

        return button;
    }

    setupEventListeners() {
        this.minimizeButton.addEventListener('click', () => {
            this.toggleMinimized();
        });

        // Play e pausa
        this.playButton.addEventListener('click', () => {
            if (this.audioProcessor.isPlaying) {
                this.audioProcessor.pause();
            } else {
                this.audioProcessor.play().catch(error => console.error('Erro ao tocar:', error));
            }
        });

        // Volume
        this.volumeSlider.addEventListener('input', (e) => {
            this.audioProcessor.setVolume(parseFloat(e.target.value));
        });

        // Clicar na waveform salta para esse ponto do som
        this.waveCanvas.addEventListener('click', (e) => {
            const rect = this.waveCanvas.getBoundingClientRect();
            this.audioProcessor.seek((e.clientX - rect.left) / rect.width);
            this.drawWaveform();
        });

        this.answerButton.addEventListener('click', () => {
            if (this.answered) {
                if (this.onNext) {
                    this.onNext();
                }
                return;
            }

            if (this.selected !== null && this.onAnswer) {
                this.answered = true;
                this.onAnswer(this.selected, this.question);
            }
        });

        window.addEventListener('resize', () => {
            this.drawWaveform();
        });
    }

    // Atualiza o botão de play e a waveform 20 vezes por segundo
    setupAudioLevels() {
        setInterval(() => {
            this.setButtonStates(this.audioProcessor.isPlaying);
            this.drawWaveform();
        }, 50);
    }

    // Troca o ícone do botão entre play e pausa
    setButtonStates(playing) {
        if (playing === this.lastPlaying) {
            return;
        }

        this.lastPlaying = playing;

        if (playing) {
            this.playIcon.className = 'fa-solid fa-pause';
            this.playButton.title = 'Pausa';
        } else {
            this.playIcon.className = 'fa-solid fa-play';
            this.playButton.title = 'Tocar';
        }
    }

    // Esconde ou mostra a pergunta (para se poder ver a cidade)
    toggleMinimized() {
        const minimized = this.card.classList.toggle('minimized');

        this.minimizeButton.title = minimized ? 'Mostrar a pergunta' : 'Esconder a pergunta';
        this.minimizeButton.setAttribute('aria-label', minimized ? 'Mostrar a pergunta' : 'Esconder a pergunta');
        this.minimizeIcon.className = minimized ? 'fa-solid fa-expand' : 'fa-solid fa-minus';
        this.minimizeText.textContent = minimized ? ' Mostrar a pergunta' : '';
    }

    // Põe um ícone e um texto no botão principal
    setAnswerButton(iconClass, text) {
        this.answerButton.innerHTML = '';

        const icon = document.createElement('i');
        icon.className = `fa-solid ${iconClass}`;

        this.answerButton.appendChild(icon);
        this.answerButton.appendChild(document.createTextNode(` ${text}`));
    }

    // Mostra uma pergunta: texto, opções e carrega o som
    async showQuestion(question) {
        this.question = question;
        this.selected = null;
        this.answered = false;
        this.card.classList.remove('ended');
        this.answerButton.disabled = true;
        this.setAnswerButton('fa-check', 'Responder');
        this.questionText.textContent = question.question;

        this.optionsBox.innerHTML = '';
        question.options.forEach((text, index) => {
            this.optionsBox.appendChild(this.createOptionButton(text, index));
        });

        console.log(`A carregar o som: ${question.audio}`);

        try {
            await this.audioProcessor.loadAudioUrl(question.audio);
        } catch (error) {
            console.error('Não conseguiu carregar o som:', question.audio, error);
        }
        this.drawWaveform();
    }

    // Marca a opção escolhida
    selectOption(index) {
        this.selected = index;
        this.answerButton.disabled = false;

        const buttons = this.optionsBox.querySelectorAll('.option-btn');
        buttons.forEach((button, i) => {
            button.classList.toggle('selected', i === index);
        });
    }

    // Mostra a opção certa a verde e a errada (se foi escolhida) a vermelho
    showResult(correctIndex, selectedIndex, isLast) {
        const buttons = this.optionsBox.querySelectorAll('.option-btn');

        for (let i = 0; i < buttons.length; i++) {
            buttons[i].disabled = true;

            if (i === correctIndex) {
                buttons[i].classList.add('correct');
            } else if (i === selectedIndex) {
                buttons[i].classList.add('wrong');
            }
        }

        this.answerButton.disabled = false;
        if (isLast) {
            this.setAnswerButton('fa-flag-checkered', 'Ver resultado');
        } else {
            this.setAnswerButton('fa-arrow-right', 'Seguinte');
        }
    }

    // Tela de fim de jogo
    showEnd(score, correct, total) {
        this.audioProcessor.stop();
        this.card.classList.add('ended');

        this.questionText.textContent = 'Fim do jogo!';
        this.optionsBox.innerHTML = '';

        const scoreText = document.createElement('p');
        scoreText.className = 'end-text';
        scoreText.textContent = `Pontuação: ${score}`;

        const correctText = document.createElement('p');
        correctText.className = 'end-text';
        correctText.textContent = `Acertos: ${correct} / ${total}`;

        this.optionsBox.appendChild(scoreText);
        this.optionsBox.appendChild(correctText);

        this.answered = true;
        this.answerButton.disabled = false;
        this.setAnswerButton('fa-rotate-right', 'Jogar de novo');
    }

    // Desenha a waveform
    drawWaveform() {
        const canvas = this.waveCanvas;

        // Cartão minimizado ou no fim do jogo, o canvas está escondido
        if (canvas.clientWidth === 0) {
            return;
        }

        if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
            canvas.width = canvas.clientWidth;
            canvas.height = canvas.clientHeight;
        }

        this.waveCtx.clearRect(0, 0, canvas.width, canvas.height);

        const peaks = this.audioProcessor.getPeaks();
        const progress = this.audioProcessor.getProgress();
        const middle = canvas.height / 2;

        // Sem picos (som ainda a carregar ou em falta)
        if (peaks.length === 0) {
            this.waveCtx.fillStyle = 'rgba(139, 108, 255, 0.35)';
            this.waveCtx.fillRect(0, middle - 1, canvas.width, 2);
            return;
        }

        const slot = canvas.width / peaks.length;
        const barWidth = Math.max(slot * 0.6, 1);

        peaks.forEach((peak, i) => {
            const barHeight = Math.max(peak * canvas.height * 0.9, 3);
            const played = (i / peaks.length) < progress;

            this.waveCtx.fillStyle = played ? '#a58bff' : 'rgba(139, 108, 255, 0.35)';
            this.waveCtx.fillRect(i * slot, middle - barHeight / 2, barWidth, barHeight);
        });
    }
}
