// Cartão para adicionar sons do utilizador
class SoundForm {
    constructor(game, audioProcessor, categories) {
        this.game = game;
        this.audioProcessor = audioProcessor;

        this.dialog = document.getElementById('add-dialog');
        this.form = document.getElementById('add-form');
        this.message = document.getElementById('add-message');

        // Os ids dos sons do utilizador começam em 1000 para não se misturarem com os do JSON
        this.nextId = 1000;

        this.fillCategories(categories);
        this.setupEvents();
    }

    // Põe as categorias do JSON na lista de escolha
    fillCategories(categories) {
        const select = document.getElementById('add-category');

        for (const category of categories) {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            select.appendChild(option);
        }
    }

    setupEvents() {
        document.getElementById('chooseAudioFile').addEventListener('click', () => {
            document.getElementById('add-file').click();
        });

        document.getElementById('add-file').addEventListener('change', () => {
            this.showFileName();
        });

        document.getElementById('add-button').addEventListener('click', () => {
            this.showMessage('', true);
            this.dialog.showModal();
        });

        document.getElementById('add-cancel').addEventListener('click', () => {
            this.dialog.close();
        });

        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addSound();
        });
    }

    async addSound() {
        const file = document.getElementById('add-file').files[0];
        const questionText = document.getElementById('add-question').value.trim();
        const category = document.getElementById('add-category').value;
        const answer = parseInt(document.getElementById('add-answer').value);

        const options = [];
        for (const input of document.querySelectorAll('.add-option')) {
            options.push(input.value.trim());
        }

        // Verificar se está tudo preenchido
        if (!file) {
            this.showMessage('Escolhe um ficheiro de som.', false);
            return;
        }
        if (questionText === '') {
            this.showMessage('Escreve a pergunta.', false);
            return;
        }
        for (const option of options) {
            if (option === '') {
                this.showMessage('Preenche as 4 opções.', false);
                return;
            }
        }

        // Verificar se o som é válido (se não for, não consegue ser decodificado)
        const valid = await this.audioProcessor.checkAudioFile(file);
        if (!valid) {
            this.showMessage('O ficheiro não conseguiu ser lido.', false);
            return;
        }

        const url = URL.createObjectURL(file);

        const question = {
            id: this.nextId,
            category: category,
            audio: url,
            question: questionText,
            options: options,
            answer: answer
        };

        console.log(`Som adicionado: ${file.name}`);
        this.nextId++;
        this.game.addQuestion(question);
        this.form.reset();
        this.showFileName();
        this.showMessage('Som adicionado! Aparece no fim das perguntas.', true);
    }

    // Mostra o nome do ficheiro escolhido no botão
    showFileName() {
        const file = document.getElementById('add-file').files[0];
        const button = document.getElementById('chooseAudioFile');

        if (file) {
            button.textContent = file.name;
        } else {
            button.textContent = 'Escolher ficheiro';
        }
    }

    // Mostra uma mensagem no formulário (verde se correu bem, rosa se houve erro)
    showMessage(text, ok) {
        this.message.textContent = text;
        this.message.classList.toggle('ok', ok);
        this.message.classList.toggle('error', !ok);
    }
}
