// Lógica do Jogo
class GameManager {
    constructor(questions, card, categories) { //Alterado
        this.allQuestions = questions; //Adicionado. Vai ser onde estão todas as 20 perguntas
        this.questions = []; //Adicionado. São as perguntas do jogo atual
        this.userQuestions = []; //Adicionado. São as perguntas adicionadas pelo utilizador
        this.categories = categories; //Adicionado. Agora, o GameManager recebe todas as categorias disponíveis
        this.card = card;

        this.currentIndex = 0;
        this.score = 0;
        this.correctCount = 0;
        this.streak = 0;
        this.bestStreak = 0;
        this.bestScore = 0;
        this.results = [];
        this.finished = false;

        this.startTime = 0;
        this.timerId = null;

        // Função que o index.qmd define: chamada sempre que os resultados mudam
        this.onChange = null;

        // O cartão avisa o jogo quando o utilizador responde ou carrega em "Seguinte"
        this.card.onAnswer = (selected, question) => this.answer(selected, question);
        this.card.onNext = () => this.next();
    }

    start() {
        this.selectQuestions();

        this.currentIndex = 0;
        this.score = 0;
        this.correctCount = 0;
        this.streak = 0;
        this.results = [];
        this.finished = false;

        console.log('Jogo iniciado');
        this.notifyChange();
        this.showQuestion();
    }

    //Adicionado. Basicamente baralha as perguntas
    shuffleQuestions(questions) {
        for (let i = questions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));

            const temp = questions[i];
            questions[i] = questions[j];
            questions[j] = temp;
        }
    }

    //Adicionado também. Ele escolhe as perguntas por categoria
    selectQuestions() {
        this.questions = [];

        const doubleCategory = this.categories[Math.floor(Math.random() * this.categories.length)];

        for (const category of this.categories) {
            const categoryQuestions = this.allQuestions.filter(q => q.category === category);

            this.shuffleQuestions(categoryQuestions);

            const n = category === doubleCategory ? 2 : 1;

            this.questions.push(...categoryQuestions.slice(0, n));
        }

        this.shuffleQuestions(this.questions);
        this.questions.push(...this.userQuestions);
    }

    async showQuestion() {
        const question = this.questions[this.currentIndex];

        await this.card.showQuestion(question);

        this.startTime = Date.now();
        this.startTimer();
        this.updateStats(question);
    }

    startTimer() {
        this.stopTimer();
        this.timerId = setInterval(() => {
            const seconds = (Date.now() - this.startTime) / 1000;
            document.getElementById('stat-time').textContent = `${seconds.toFixed(1)}s`;
        }, 100);
    }

    stopTimer() {
        if (this.timerId !== null) {
            clearInterval(this.timerId);
            this.timerId = null;
        }
    }

    // O utilizador carregou em "Responder"
    answer(selected, question) {
        this.stopTimer();

        const time = (Date.now() - this.startTime) / 1000;
        const correct = selected === question.answer;
        let points = 0;

        if (correct) {
            // 10 pontos por acerto, mais 5 se responder em menos de 5 segundos
            points = 10;
            if (time < 5) {
                points += 5;
            }
            this.correctCount++;
            this.streak++;
            if (this.streak > this.bestStreak) {
                this.bestStreak = this.streak;
            }
        } else {
            this.streak = 0;
        }

        console.log(`Resposta ${correct ? 'certa' : 'errada'} em ${time.toFixed(1)}s`);

        this.score += points;
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
        }

        this.results.push({
            id: question.id,
            category: question.category,
            correct: correct,
            time: time,
            points: points,
            total: this.score
        });

        // Na última pergunta o botão passa a "Ver resultado"
        const isLast = this.currentIndex === this.questions.length - 1;

        this.card.showResult(question.answer, selected, isLast);
        this.updateStats(question);
        this.notifyChange();
    }

    // O utilizador carregou em "Seguinte" (ou "Jogar de novo")
    next() {
        if (this.finished) {
            this.start();
            return;
        }

        this.currentIndex++;

        if (this.currentIndex < this.questions.length) {
            this.showQuestion();
        } else {
            this.finish();
        }
    }

    finish() {
        console.log('Fim do jogo');
        this.finished = true;
        this.stopTimer();
        this.card.showEnd(this.score, this.correctCount, this.results.length);
    }

    // Acrescenta uma pergunta do utilizador
    addQuestion(question) {
        console.log(`Pergunta adicionada: ${question.question}`);
        this.userQuestions.push(question);
        this.questions.push(question);

        let number = this.currentIndex + 1;
        if (this.finished) {
            number = this.results.length;
        }
        document.getElementById('stat-question').textContent = `${number} / ${this.questions.length}`;

        this.notifyChange();
    }

    // Avisa os gráficos que os resultados mudaram
    notifyChange() {
        if (this.onChange) {
            this.onChange();
        }
    }

    // Percentagem de acertos
    getAccuracy() {
        if (this.results.length === 0) {
            return 0;
        }
        return Math.round((this.correctCount / this.results.length) * 100);
    }

    // Tempo médio de resposta
    getAverageTime() {
        if (this.results.length === 0) {
            return 0;
        }

        let sum = 0;
        for (const result of this.results) {
            sum += result.time;
        }
        return sum / this.results.length;
    }

    // Atualiza as métricas
    updateStats(question) {
        document.getElementById('stat-score').textContent = this.score;
        document.getElementById('stat-accuracy').textContent = `${this.getAccuracy()}%`;
        document.getElementById('stat-question').textContent = `${this.currentIndex + 1} / ${this.questions.length}`;
        document.getElementById('stat-category').textContent = question.category;
    }
}
