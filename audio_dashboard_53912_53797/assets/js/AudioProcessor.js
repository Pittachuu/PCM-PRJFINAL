// Processamento de Áudio
class AudioProcessor {
    constructor() {
        this.audioContext = null;
        this.analyser = null;
        this.gainNode = null;
        this.frequencyData = new Uint8Array();
        this.waveformData = new Uint8Array();
        this.isPlaying = false;
        this.sourceNode = null;

        this.audioBuffer = null;
        this.volume = 0.7;
        this.startTime = 0;
        this.offset = 0;

        // Picos para desenhar a waveform
        this.peaks = [];
    }

    setupAnalyser(source) {
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 2048;
        this.analyser.smoothingTimeConstant = 0.8;
        source.connect(this.analyser);
        this.frequencyData = new Uint8Array(this.analyser.frequencyBinCount);
        this.waveformData = new Uint8Array(this.analyser.fftSize);
    }

    async loadAudioFile(file) {
        this.stop();
        this.audioContext = new AudioContext();

        // Controlo do volume
        this.gainNode = this.audioContext.createGain();
        this.gainNode.gain.value = this.volume;
        this.gainNode.connect(this.audioContext.destination);

        const arrayBuffer = await file.arrayBuffer();
        this.audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
        this.calculatePeaks(120);
    }

    async loadAudioUrl(url) {
        const response = await fetch(url);
        const blob = await response.blob();
        await this.loadAudioFile(blob);
    }

    async checkAudioFile(file) {
        const tempContext = new AudioContext();

        try {
            const arrayBuffer = await file.arrayBuffer();
            await tempContext.decodeAudioData(arrayBuffer);
            tempContext.close();
            return true;
        } catch (error) {
            tempContext.close();
            return false;
        }
    }

    async play() {
        if (!this.audioBuffer || this.isPlaying) {
            return;
        }

        if (this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }

        // Se o som já tinha acabado, começa outra vez do início
        if (this.offset >= this.audioBuffer.duration) {
            this.offset = 0;
        }

        const source = this.audioContext.createBufferSource();
        source.buffer = this.audioBuffer;
        this.setupAnalyser(source);
        this.analyser.connect(this.gainNode);

        source.onended = () => {
            if (this.sourceNode === source) {
                this.isPlaying = false;
                this.offset = 0;
            }
        };

        this.sourceNode = source;
        this.startTime = this.audioContext.currentTime;
        source.start(0, this.offset);
        this.isPlaying = true;
    }

    pause() {
        if (!this.isPlaying) {
            return;
        }

        this.offset = this.getCurrentTime();
        this.sourceNode.onended = null;
        this.sourceNode.stop();
        this.sourceNode = null;
        this.isPlaying = false;
    }

    stop() {
        if (this.sourceNode) {
            this.sourceNode.onended = null;
            this.sourceNode = null;
        }

        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }

        this.analyser = null;
        this.gainNode = null;
        this.audioBuffer = null;
        this.peaks = [];
        this.offset = 0;
        this.frequencyData.fill(0);
        this.waveformData.fill(128);
        this.isPlaying = false;
    }

    update() {
        if (!this.analyser) {
            return;
        }

        this.analyser.getByteFrequencyData(this.frequencyData);
        this.analyser.getByteTimeDomainData(this.waveformData);
    }

    getFrequencyData() {
        return this.frequencyData;
    }

    getWaveformData() {
        return this.waveformData;
    }

    calculateAudioLevel() {
        if (this.waveformData.length === 0) {
            return 0;
        }

        let sum = 0;
        for (let i = 0; i < this.waveformData.length; i++) {
            const valor = (this.waveformData[i] - 128) / 128;
            sum += valor * valor;
        }
        return Math.sqrt(sum / this.waveformData.length);
    }

    // Média (0 a 1) das frequências entre duas posições do array
    averageRange(start, end) {
        if (end <= start) {
            return 0;
        }

        let sum = 0;
        for (let i = start; i < end; i++) {
            sum += this.frequencyData[i];
        }
        return sum / (end - start) / 255;
    }

    // Nível dos graves (até 250 Hz), médios (até 2000 Hz) e agudos (até 8000 Hz)
    getBands() {
        if (!this.analyser) {
            return { bass: 0, mid: 0, high: 0 };
        }

        // Quantos Hz tem cada posição do array
        const hzPerBin = this.audioContext.sampleRate / this.analyser.fftSize;
        const bassEnd = Math.floor(250 / hzPerBin);
        const midEnd = Math.floor(2000 / hzPerBin);
        const highEnd = Math.floor(8000 / hzPerBin);

        return {
            bass: this.averageRange(0, bassEnd),
            mid: this.averageRange(bassEnd, midEnd),
            high: this.averageRange(midEnd, highEnd)
        };
    }

    // Divide o som em pedaços e guarda o valor mais alto de cada um (para a waveform)
    calculatePeaks(count) {
        const samples = this.audioBuffer.getChannelData(0);
        const blockSize = Math.floor(samples.length / count);
        const peaks = [];

        for (let i = 0; i < count; i++) {
            let max = 0;
            for (let j = 0; j < blockSize; j++) {
                const valor = Math.abs(samples[i * blockSize + j]);
                if (valor > max) {
                    max = valor;
                }
            }
            peaks.push(max);
        }

        // Normaliza para o maior pico ser 1
        const biggest = Math.max(...peaks, 0.0001);
        this.peaks = peaks.map(peak => peak / biggest);
    }

    getPeaks() {
        return this.peaks;
    }

    setVolume(value) {
        this.volume = Math.max(0, Math.min(1, value));

        if (this.gainNode) {
            this.gainNode.gain.value = this.volume;
        }
    }

    // Posição atual do som em segundos
    getCurrentTime() {
        if (this.isPlaying) {
            return this.offset + (this.audioContext.currentTime - this.startTime);
        }
        return this.offset;
    }

    // Posição atual entre 0 e 1 (para o cursor da waveform)
    getProgress() {
        if (!this.audioBuffer) {
            return 0;
        }
        return Math.min(this.getCurrentTime() / this.audioBuffer.duration, 1);
    }

    // Salta para uma posição entre 0 e 1 (clicar na waveform)
    seek(progress) {
        if (!this.audioBuffer) {
            return;
        }

        const wasPlaying = this.isPlaying;
        if (wasPlaying) {
            this.pause();
        }

        this.offset = progress * this.audioBuffer.duration;

        if (wasPlaying) {
            this.play();
        }
    }
}
