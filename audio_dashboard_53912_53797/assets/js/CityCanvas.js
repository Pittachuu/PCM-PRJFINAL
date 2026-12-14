// CityCanvas cidade noturna desenhada no canvas que reage ao áudio
class CityCanvas {
    constructor(canvas, audioProcessor) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.audioProcessor = audioProcessor;

        this.stars = [];
        this.buildings = [];
        this.time = 0;
        this.animationId = null;
        this.isRunning = false;

        // Propriedades: intensidade (reação ao volume), 0 = a cidade não reage, 1 = reage totalmente
        this.properties = {};
        this.properties.intensity = 0.6;

        // Níveis usados ao desenhar (0 a 1)
        this.levels = { total: 0, bass: 0, mid: 0, high: 0 };

        // Cores de cada camada de prédios, da mais longe para a mais perto
        this.layerColors = ['#15153f', '#1d1b4f', '#26215f'];

        // Cores das janelas, das estrelas e dos reflexos na água
        this.windowColors = ['#ffcf5a', '#ff9f5a', '#ff5c9d', '#38bdf8', '#b78bff'];
        this.starColors = ['#ffffff', '#ffd6f0', '#cfe8ff'];

        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = this.canvas.clientWidth;
        this.canvas.height = this.canvas.clientHeight;
        this.groundY = this.canvas.height * 0.8;
        this.generate();

        if (!this.isRunning) {
            this.draw();
        }
    }

    // Cria as estrelas e os prédios (só quando o tamanho muda)
    generate() {
        const W = this.canvas.width;
        const H = this.canvas.height;

        this.stars = [];
        const numStars = Math.floor(W / 8);
        for (let i = 0; i < numStars; i++) {
            this.stars.push({
                x: Math.random() * W,
                y: Math.random() * this.groundY * 0.7,
                radius: Math.random() * 1.4 + 0.3,
                phase: Math.random() * Math.PI * 2,
                speed: Math.random() * 2 + 0.5,
                color: this.starColors[Math.floor(Math.random() * this.starColors.length)]
            });
        }

        this.buildings = [];
        // Camadas: 0 = fundo (mais alta e escura), 2 = frente (mais baixa e larga)
        const layers = [
            { minW: 40, maxW: 80, minH: 0.30, maxH: 0.55 },
            { minW: 50, maxW: 100, minH: 0.20, maxH: 0.42 },
            { minW: 60, maxW: 120, minH: 0.12, maxH: 0.30 }
        ];

        layers.forEach((layer, index) => {
            let x = -20;
            while (x < W) {
                const w = layer.minW + Math.random() * (layer.maxW - layer.minW);
                const h = H * (layer.minH + Math.random() * (layer.maxH - layer.minH));
                this.buildings.push({
                    x: x,
                    w: w,
                    h: h,
                    layer: index,
                    beacon: Math.random() < 0.25,
                    windows: this.createWindows(w, h)
                });
                x += w * (0.7 + Math.random() * 0.5);
            }
        });
    }

    // Grelha de janelas de um prédio, cada uma tem um "limiar" para acender e uma cor
    createWindows(w, h) {
        const windows = [];
        const size = 6;
        const gap = 9;
        const cols = Math.floor((w - 10) / (size + gap));
        const rows = Math.floor((h - 20) / (size + gap));

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                windows.push({
                    x: 8 + c * (size + gap),
                    y: 12 + r * (size + gap),
                    size: size,
                    threshold: Math.random(),
                    color: this.windowColors[Math.floor(Math.random() * this.windowColors.length)]
                });
            }
        }
        return windows;
    }

    start() {
        if (this.isRunning) {
            return;
        }

        this.isRunning = true;
        this.animate();
    }

    stop() {
        this.isRunning = false;
        if (this.animationId !== null) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    animate() {
        if (!this.isRunning) {
            return;
        }

        this.update();
        this.draw();
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    update() {
        this.time += 0.016;
        this.audioProcessor.update();

        const bands = this.audioProcessor.getBands();
        const total = Math.min(this.audioProcessor.calculateAudioLevel() * 2, 1);
        const breath = (Math.sin(this.time * 0.8) + 1) / 2;

        this.levels.bass = this.lerp(this.levels.bass, bands.bass * this.properties.intensity, 0.15);
        this.levels.mid = this.lerp(this.levels.mid, bands.mid * this.properties.intensity, 0.15);
        this.levels.high = this.lerp(this.levels.high, bands.high * this.properties.intensity, 0.15);

        this.levels.total = this.lerp(this.levels.total, Math.max(total * this.properties.intensity, 0.05 * breath), 0.15);
    }

    lerp(start, end, t) {
        return start + (end - start) * t;
    }

    draw() {
        this.clearCanvas();
        this.ctx.save();
        this.drawSky();
        this.drawStars();
        this.drawMoon();
        for (let layer = 0; layer < 3; layer++) {
            this.drawLayer(layer);
        }
        this.drawWater();
        this.ctx.restore();
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // O horizonte muda de cor: graves = rosa, médios = azul-esverdeado, agudos = azul
    drawSky() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.groundY);

        const red = Math.round(50 + this.levels.bass * 160);
        const green = Math.round(35 + this.levels.mid * 140);
        const blue = Math.round(120 + this.levels.high * 140);

        gradient.addColorStop(0, '#070722');
        gradient.addColorStop(0.6, '#15114a');
        gradient.addColorStop(1, `rgb(${red}, ${green}, ${blue})`);

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.groundY + 1);
    }

    // Os agudos (high) fazem as estrelas brilhar mais
    drawStars() {
        for (const star of this.stars) {
            const twinkle = 0.35 + 0.25 * Math.sin(this.time * star.speed + star.phase);
            this.ctx.globalAlpha = Math.min(twinkle + this.levels.high * 0.5, 1);
            this.ctx.fillStyle = star.color;
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.radius * (1 + this.levels.high * 0.6), 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.globalAlpha = 1;
    }

    drawMoon() {
        const x = this.canvas.width * 0.82;
        const y = this.canvas.height * 0.2;
        const radius = Math.min(this.canvas.width, this.canvas.height) * 0.07;

        const haloRadius = radius * (2 + this.levels.total * 2.5);
        const halo = this.ctx.createRadialGradient(x, y, radius * 0.8, x, y, haloRadius);
        halo.addColorStop(0, 'rgba(255, 235, 170, 0.45)');
        halo.addColorStop(1, 'rgba(255, 235, 170, 0)');
        this.ctx.fillStyle = halo;
        this.ctx.beginPath();
        this.ctx.arc(x, y, haloRadius, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = '#ffe9a8';
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fill();
    }

    // Desenha todos os prédios de uma camada
    drawLayer(layer) {
        // Os graves (bass) fazem os prédios "pulsar" em altura; mais nos da frente
        const pulse = this.levels.bass * 0.04 * (layer + 1);

        for (const building of this.buildings) {
            if (building.layer !== layer) {
                continue;
            }

            const height = building.h * (1 + pulse);
            const top = this.groundY - height;

            this.ctx.fillStyle = this.layerColors[layer];
            this.ctx.fillRect(building.x, top, building.w, height);

            this.drawWindows(building, top, layer);

            // Luz de aviso no telhado, a piscar devagar
            if (building.beacon) {
                this.ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(this.time * 2 + building.x));
                this.ctx.fillStyle = '#ff4d6d';
                this.ctx.beginPath();
                this.ctx.arc(building.x + building.w / 2, top - 3, 2.5, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.globalAlpha = 1;
            }
        }
    }

    // Os médios (mid) acendem as janelas, com uma transição suave
    drawWindows(building, top, layer) {
        // Janelas mais ao fundo são mais fracas
        const brightness = 0.5 + layer * 0.25;
        const energy = 0.1 + this.levels.mid * 0.9;

        for (const win of building.windows) {
            const alpha = (energy - win.threshold) * 5;
            if (alpha <= 0) {
                continue;
            }

            this.ctx.globalAlpha = Math.min(alpha, 1) * brightness;
            this.ctx.fillStyle = win.color;
            this.ctx.fillRect(building.x + win.x, top + win.y, win.size, win.size);
        }
        this.ctx.globalAlpha = 1;
    }

    // Rio com reflexos coloridos que ondulam com o volume
    drawWater() {
        const W = this.canvas.width;
        const H = this.canvas.height;

        const water = this.ctx.createLinearGradient(0, this.groundY, 0, H);
        water.addColorStop(0, '#1a1560');
        water.addColorStop(1, '#070722');
        this.ctx.fillStyle = water;
        this.ctx.fillRect(0, this.groundY, W, H - this.groundY);

        const lines = Math.floor(W / 40);
        for (let i = 0; i < lines; i++) {
            const x = (i * 40 + 20) + Math.sin(this.time * 2 + i) * (3 + this.levels.total * 15);
            const length = (H - this.groundY) * (0.2 + this.levels.mid * 0.5) * (0.4 + (i % 3) * 0.3);
            this.ctx.globalAlpha = 0.2 + this.levels.total * 0.3;
            this.ctx.fillStyle = this.windowColors[i % this.windowColors.length];
            this.ctx.fillRect(x, this.groundY + 6 + (i % 4) * 8, 2 + this.levels.bass * 2, length);
        }
        this.ctx.globalAlpha = 1;
    }
}
