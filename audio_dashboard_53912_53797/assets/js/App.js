// Classe principal da aplicação
class App {
    constructor(questions) {
        this.audioProcessor = new AudioProcessor();
        this.cityCanvas = new CityCanvas(document.getElementById('cityCanvas'), this.audioProcessor);
        this.questionCard = new QuestionCard(document.getElementById('card-area'), this.audioProcessor);
        this.game = new GameManager(questions.questions, this.questionCard, questions.categories);
        this.soundForm = new SoundForm(this.game, this.audioProcessor, questions.categories);

        // Inicialização
        this.init();
    }

    init() {
        console.log('App inicializada');
        this.cityCanvas.start();
        this.game.start();
    }
}
