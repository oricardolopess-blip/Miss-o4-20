// ============================================================================
// SISTEMA DE ÁUDIO PROCEDURAL
// ============================================================================
class AudioManager {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.sfxEnabled = true;
        this.musicEnabled = true;
        this.bgmInterval = null;
        this.init();
    }
    init() {
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.connect(this.ctx.destination);
            this.masterGain.gain.value = 0.4;
        } catch(e) { console.log('Audio não suportado'); }
    }
    resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); }
    playTone(freq, type, duration, volume) {
        if (!this.sfxEnabled || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(volume || 0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }
    playJump() {
        this.playTone(300, 'square', 0.1, 0.12);
        setTimeout(() => this.playTone(450, 'square', 0.1, 0.12), 50);
    }
    playDoubleJump() {
        this.playTone(400, 'square', 0.08, 0.12);
        setTimeout(() => this.playTone(600, 'square', 0.08, 0.12), 40);
        setTimeout(() => this.playTone(800, 'square', 0.1, 0.12), 80);
    }
    playDash() {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);
    }
    playCollect() {
        this.playTone(880, 'sine', 0.1, 0.15);
        setTimeout(() => this.playTone(1100, 'sine', 0.15, 0.15), 80);
    }
    playHurt() {
        this.playTone(150, 'sawtooth', 0.3, 0.15);
        setTimeout(() => this.playTone(100, 'sawtooth', 0.3, 0.15), 100);
    }
    playCheckpoint() {
        [523, 659, 784, 1047].forEach((f, i) => {
            setTimeout(() => this.playTone(f, 'sine', 0.3, 0.12), i * 100);
        });
    }
    playGameOver() {
        [400, 350, 300, 200].forEach((f, i) => {
            setTimeout(() => this.playTone(f, 'sawtooth', 0.4, 0.15), i * 200);
        });
    }
    playVictory() {
        [523, 587, 659, 784, 880, 1047].forEach((f, i) => {
            setTimeout(() => this.playTone(f, 'sine', 0.3, 0.12), i * 120);
        });
    }
    startBGM(style) {
        if (!this.musicEnabled || !this.ctx) return;
        this.stopBGM();
        const baseFreq = style === 'reggae' ? 196 : style === 'surf' ? 246 : 261;
        this.bgmInterval = setInterval(() => {
            if (!this.musicEnabled) return;
            this.playTone(baseFreq, 'triangle', 0.4, 0.04);
            setTimeout(() => this.playTone(baseFreq * 1.25, 'triangle', 0.3, 0.03), 200);
            setTimeout(() => this.playTone(baseFreq * 1.5, 'triangle', 0.3, 0.03), 400);
        }, 800);
    }
    stopBGM() {
        if (this.bgmInterval) clearInterval(this.bgmInterval);
        this.bgmInterval = null;
    }
}
const audioManager = new AudioManager();

// ============================================================================
// SISTEMA DE SAVE
// ============================================================================
class SaveSystem {
    static save(data) {
        try { localStorage.setItem('missao420_save', JSON.stringify(data)); } catch(e) {}
    }
    static load() {
        try {
            const data = localStorage.getItem('missao420_save');
            return data ? JSON.parse(data) : this.getDefault();
        } catch(e) { return this.getDefault(); }
    }
    static getDefault() {
        return {
            unlockedLevel: 1,
            collectibles: {},
            rankings: {},
            achievements: [],
            settings: { sfx: true, music: true },
            skins: { equipped: 'default', unlocked: ['default'] },
            lives: 3,
            totalScore: 0
        };
    }
    static addCollectible(level, id) {
        const save = this.load();
        if (!save.collectibles[level]) save.collectibles[level] = [];
        if (!save.collectibles[level].includes(id)) {
            save.collectibles[level].push(id);
            this.save(save);
            return true;
        }
        return false;
    }
    static unlockLevel(level) {
        const save = this.load();
        if (save.unlockedLevel < level) {
            save.unlockedLevel = level;
            this.save(save);
        }
    }
    static saveRanking(level, time, score, rank) {
        const save = this.load();
        if (!save.rankings[level] || save.rankings[level].score < score) {
            save.rankings[level] = { time, score, rank };
            this.save(save);
        }
    }
    static addAchievement(id) {
        const save = this.load();
        if (!save.achievements.includes(id)) {
            save.achievements.push(id);
            this.save(save);
            return true;
        }
        return false;
    }
}

// ============================================================================
// GERADOR DE ASSETS PROCEDURAIS
// ============================================================================
class AssetGenerator {
    static generateAll(scene) {
        this.generatePlayer(scene);
        this.generateTiles(scene);
        this.generateCollectibles(scene);
        this.generateNPCs(scene);
        this.generateEnemies(scene);
        this.generateUI(scene);
        this.generateBackgrounds(scene);
        this.generateEffects(scene);
    }

    static generatePlayer(scene) {
        const size = 32;
        const frames = ['idle', 'run1', 'run2', 'run3', 'jump', 'fall', 'dash', 'skate', 'climb', 'slide'];
        frames.forEach((frame) => {
            const canvas = document.createElement('canvas');
            canvas.width = size; canvas.height = size;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#FF6B35';
            ctx.fillRect(8, 10, 16, 14);
            ctx.fillStyle = '#4ECDC4';
            ctx.fillRect(10, 12, 4, 4);
            ctx.fillStyle = '#FFE66D';
            ctx.fillRect(16, 14, 4, 4);
            ctx.fillStyle = '#FF6B9D';
            ctx.fillRect(12, 18, 4, 3);
            ctx.fillStyle = '#D4A373';
            ctx.fillRect(10, 2, 12, 10);
            ctx.fillStyle = '#2D1810';
            ctx.fillRect(10, 8, 12, 4);
            ctx.fillRect(9, 6, 2, 4);
            ctx.fillRect(21, 6, 2, 4);
            ctx.fillStyle = '#2E8B57';
            ctx.fillRect(9, 0, 14, 5);
            ctx.fillRect(9, 3, 16, 2);
            ctx.fillStyle = '#000';
            ctx.fillRect(12, 5, 2, 2);
            ctx.fillRect(18, 5, 2, 2);
            ctx.fillStyle = '#333';
            ctx.fillRect(8, 3, 2, 5);
            ctx.fillRect(22, 3, 2, 5);
            ctx.fillStyle = '#8B7355';
            if (frame === 'run1' || frame === 'run3') {
                ctx.fillRect(10, 24, 5, 6); ctx.fillRect(17, 24, 5, 6);
            } else if (frame === 'run2') {
                ctx.fillRect(9, 24, 5, 6); ctx.fillRect(18, 24, 5, 6);
            } else if (frame === 'jump' || frame === 'fall') {
                ctx.fillRect(9, 24, 5, 5); ctx.fillRect(18, 24, 5, 5);
            } else if (frame === 'slide') {
                ctx.fillRect(8, 26, 18, 4);
            } else {
                ctx.fillRect(10, 24, 5, 7); ctx.fillRect(17, 24, 5, 7);
            }
            ctx.fillStyle = '#FFF';
            if (frame !== 'slide') {
                ctx.fillRect(9, 29, 7, 3); ctx.fillRect(16, 29, 7, 3);
            } else {
                ctx.fillRect(8, 28, 18, 3);
            }
            ctx.fillStyle = '#6B8E23';
            ctx.fillRect(4, 8, 5, 12);
            if (frame === 'skate') {
                ctx.fillStyle = '#FF1493';
                ctx.fillRect(6, 30, 20, 2);
                ctx.fillStyle = '#FFD700';
                ctx.fillRect(8, 32, 4, 2);
                ctx.fillRect(20, 32, 4, 2);
            }
            scene.textures.addCanvas('player_' + frame, canvas);
        });
        scene.anims.create({ key: 'player_idle', frames: [{ key: 'player_idle' }], frameRate: 1, repeat: -1 });
        scene.anims.create({ key: 'player_run', frames: [{ key: 'player_run1' }, { key: 'player_run2' }, { key: 'player_run3' }, { key: 'player_run2' }], frameRate: 10, repeat: -1 });
        scene.anims.create({ key: 'player_jump', frames: [{ key: 'player_jump' }], frameRate: 1 });
        scene.anims.create({ key: 'player_fall', frames: [{ key: 'player_fall' }], frameRate: 1 });
        scene.anims.create({ key: 'player_dash', frames: [{ key: 'player_dash' }], frameRate: 1 });
        scene.anims.create({ key: 'player_skate', frames: [{ key: 'player_skate' }], frameRate: 1 });
        scene.anims.create({ key: 'player_climb', frames: [{ key: 'player_climb' }], frameRate: 1 });
        scene.anims.create({ key: 'player_slide', frames: [{ key: 'player_slide' }], frameRate: 1 });
    }

    static generateTiles(scene) {
        const tileSize = 32;
        const types = ['grass', 'dirt', 'stone', 'wood', 'sand', 'ice', 'metal'];
        const colors = {
            grass: ['#4CAF50', '#388E3C', '#2E7D32', '#66BB6A'],
            dirt: ['#8D6E63', '#6D4C41', '#5D4037', '#A1887F'],
            stone: ['#9E9E9E', '#757575', '#616161', '#BDBDBD'],
            wood: ['#A1887F', '#8D6E63', '#6D4C41', '#BCAAA4'],
            sand: ['#FFE082', '#FFD54F', '#FFCA28', '#FFF9C4'],
            ice: ['#B3E5FC', '#81D4FA', '#4FC3F7', '#E1F5FE'],
            metal: ['#607D8B', '#455A64', '#37474F', '#78909C']
        };
        types.forEach(type => {
            const canvas = document.createElement('canvas');
            canvas.width = tileSize * 4; canvas.height = tileSize * 2;
            const ctx = canvas.getContext('2d');
            const cols = colors[type];
            for (let i = 0; i < 8; i++) {
                const x = (i % 4) * tileSize;
                const y = Math.floor(i / 4) * tileSize;
                ctx.fillStyle = cols[0];
                ctx.fillRect(x, y, tileSize, tileSize);
                ctx.fillStyle = cols[1];
                for (let j = 0; j < 8; j++) {
                    ctx.fillRect(x + Math.random() * tileSize, y + Math.random() * tileSize, 3, 3);
                }
                ctx.fillStyle = cols[2];
                ctx.fillRect(x, y, tileSize, 3);
                ctx.fillStyle = cols[3];
                ctx.fillRect(x, y + tileSize - 3, tileSize, 3);
            }
            scene.textures.addCanvas('tile_' + type, canvas);
        });
        const platCanvas = document.createElement('canvas');
        platCanvas.width = 96; platCanvas.height = 16;
        const pctx = platCanvas.getContext('2d');
        pctx.fillStyle = '#8D6E63'; pctx.fillRect(0, 0, 96, 16);
        pctx.fillStyle = '#6D4C41'; pctx.fillRect(0, 0, 96, 3);
        pctx.fillStyle = '#A1887F'; pctx.fillRect(0, 13, 96, 3);
        scene.textures.addCanvas('platform', platCanvas);

        const cpCanvas = document.createElement('canvas');
        cpCanvas.width = 32; cpCanvas.height = 48;
        const cpctx = cpCanvas.getContext('2d');
        cpctx.fillStyle = '#8B4513'; cpctx.fillRect(12, 0, 8, 48);
        cpctx.fillStyle = '#FF6B6B';
        cpctx.beginPath(); cpctx.moveTo(16, 0); cpctx.lineTo(32, 12); cpctx.lineTo(16, 24); cpctx.closePath(); cpctx.fill();
        scene.textures.addCanvas('checkpoint_off', cpCanvas);

        const cpOnCanvas = document.createElement('canvas');
        cpOnCanvas.width = 32; cpOnCanvas.height = 48;
        const cpOnCtx = cpOnCanvas.getContext('2d');
        cpOnCtx.fillStyle = '#8B4513'; cpOnCtx.fillRect(12, 0, 8, 48);
        cpOnCtx.fillStyle = '#4ECDC4';
        cpOnCtx.beginPath(); cpOnCtx.moveTo(16, 0); cpOnCtx.lineTo(32, 12); cpOnCtx.lineTo(16, 24); cpOnCtx.closePath(); cpOnCtx.fill();
        scene.textures.addCanvas('checkpoint_on', cpOnCanvas);
    }

    static generateCollectibles(scene) {
        const items = [
            { name: 'bone', color: '#2E8B57' }, { name: 'disco', color: '#FF6B35' },
            { name: 'adesivo', color: '#FF6B9D' }, { name: 'fita', color: '#4ECDC4' },
            { name: 'poster', color: '#FFE66D' }, { name: 'oculos', color: '#9B59B6' },
            { name: 'camiseta', color: '#E74C3C' }, { name: 'instrumento', color: '#F39C12' },
            { name: 'pulseira', color: '#1ABC9C' }, { name: 'ticket', color: '#E67E22' }
        ];
        items.forEach(item => {
            const canvas = document.createElement('canvas');
            canvas.width = 24; canvas.height = 24;
            const ctx = canvas.getContext('2d');
            ctx.shadowColor = item.color; ctx.shadowBlur = 10;
            ctx.fillStyle = item.color;
            ctx.beginPath(); ctx.arc(12, 12, 10, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#FFF';
            ctx.beginPath(); ctx.arc(12, 10, 4, 0, Math.PI * 2); ctx.fill();
            scene.textures.addCanvas('collect_' + item.name, canvas);
        });
        const lifeCanvas = document.createElement('canvas');
        lifeCanvas.width = 24; lifeCanvas.height = 24;
        const lctx = lifeCanvas.getContext('2d');
        lctx.fillStyle = '#E74C3C';
        lctx.beginPath(); lctx.moveTo(12, 22);
        lctx.bezierCurveTo(12, 22, 2, 14, 2, 8); lctx.bezierCurveTo(2, 4, 6, 2, 12, 6);
        lctx.bezierCurveTo(18, 2, 22, 4, 22, 8); lctx.bezierCurveTo(22, 14, 12, 22, 12, 22);
        lctx.fill();
        scene.textures.addCanvas('life', lifeCanvas);
    }

    static generateNPCs(scene) {
        const npcTypes = ['bike', 'old', 'rasta', 'artist', 'surfer', 'dj', 'captain', 'doglady', 'kid', 'police'];
        const npcColors = ['#E74C3C', '#9B59B6', '#F39C12', '#1ABC9C', '#3498DB', '#E67E22', '#2ECC71', '#FF6B9D', '#FFE66D', '#95A5A6'];
        npcTypes.forEach((type, i) => {
            const canvas = document.createElement('canvas');
            canvas.width = 32; canvas.height = 48;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = npcColors[i];
            ctx.fillRect(8, 16, 16, 20);
            ctx.fillStyle = '#D4A373';
            ctx.fillRect(10, 4, 12, 14);
            ctx.fillStyle = '#000';
            ctx.fillRect(12, 10, 2, 2); ctx.fillRect(18, 10, 2, 2);
            ctx.fillStyle = '#34495E';
            ctx.fillRect(9, 36, 5, 10); ctx.fillRect(18, 36, 5, 10);
            scene.textures.addCanvas('npc_' + type, canvas);
        });
    }

    static generateEnemies(scene) {
        const enemies = ['patinador', 'vendedor', 'cachorro', 'gaivota', 'caranguejo', 'macaco'];
        const colors = ['#E74C3C', '#F39C12', '#8B4513', '#ECF0F1', '#E67E22', '#795548'];
        enemies.forEach((enemy, i) => {
            const canvas = document.createElement('canvas');
            canvas.width = 32; canvas.height = 32;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = colors[i];
            ctx.fillRect(4, 4, 24, 24);
            ctx.fillStyle = '#FFF';
            ctx.fillRect(8, 10, 6, 6); ctx.fillRect(18, 10, 6, 6);
            ctx.fillStyle = '#C0392B';
            ctx.fillRect(10, 12, 3, 3); ctx.fillRect(20, 12, 3, 3);
            ctx.fillStyle = '#000';
            ctx.fillRect(10, 22, 12, 3);
            scene.textures.addCanvas('enemy_' + enemy, canvas);
        });
    }

    static generateUI(scene) {
        const btnCanvas = document.createElement('canvas');
        btnCanvas.width = 200; btnCanvas.height = 50;
        const bctx = btnCanvas.getContext('2d');
        bctx.fillStyle = '#2E8B57'; bctx.fillRect(0, 0, 200, 50);
        bctx.fillStyle = '#1B5E20'; bctx.fillRect(0, 0, 200, 5); bctx.fillRect(0, 45, 200, 5);
        bctx.fillStyle = '#4CAF50'; bctx.fillRect(5, 5, 190, 3);
        scene.textures.addCanvas('btn_green', btnCanvas);

        const panelCanvas = document.createElement('canvas');
        panelCanvas.width = 400; panelCanvas.height = 300;
        const pctx = panelCanvas.getContext('2d');
        pctx.fillStyle = 'rgba(0, 0, 0, 0.85)'; pctx.fillRect(0, 0, 400, 300);
        pctx.strokeStyle = '#4ECDC4'; pctx.lineWidth = 3; pctx.strokeRect(5, 5, 390, 290);
        scene.textures.addCanvas('panel', panelCanvas);

        const logoCanvas = document.createElement('canvas');
        logoCanvas.width = 600; logoCanvas.height = 120;
        const lctx = logoCanvas.getContext('2d');
        lctx.fillStyle = '#2E8B57'; lctx.font = 'bold 72px Courier New'; lctx.textAlign = 'center';
        lctx.fillText('MISSÃO', 300, 60);
        lctx.fillStyle = '#4ECDC4';
        lctx.fillText('4:20', 300, 110);
        scene.textures.addCanvas('logo', logoCanvas);
    }

    static generateBackgrounds(scene) {
        const bgs = ['bairro', 'skate', 'centro', 'praia', 'parque', 'camping', 'palco'];
        const palettes = [
            ['#87CEEB', '#E8F5E9', '#4CAF50'], ['#FFCC80', '#FFE0B2', '#FF9800'],
            ['#B0BEC5', '#CFD8DC', '#607D8B'], ['#4FC3F7', '#B3E5FC', '#0288D1'],
            ['#66BB6A', '#C8E6C9', '#2E7D32'], ['#AB47BC', '#E1BEE7', '#7B1FA2'],
            ['#1A1A2E', '#16213E', '#0F3460']
        ];
        bgs.forEach((bg, i) => {
            const canvas = document.createElement('canvas');
            canvas.width = 1280; canvas.height = 720;
            const ctx = canvas.getContext('2d');
            const grad = ctx.createLinearGradient(0, 0, 0, 720);
            grad.addColorStop(0, palettes[i][0]); grad.addColorStop(0.5, palettes[i][1]); grad.addColorStop(1, palettes[i][2]);
            ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 720);
            if (bg === 'bairro') {
                for (let x = 0; x < 1280; x += 150) {
                    ctx.fillStyle = '#FFCC80'; ctx.fillRect(x, 400, 100, 200);
                    ctx.fillStyle = '#D84315';
                    ctx.beginPath(); ctx.moveTo(x - 10, 400); ctx.lineTo(x + 50, 350); ctx.lineTo(x + 110, 400); ctx.fill();
                }
            } else if (bg === 'skate') {
                for (let x = 0; x < 1280; x += 300) {
                    ctx.fillStyle = '#795548';
                    ctx.beginPath(); ctx.moveTo(x, 720); ctx.quadraticCurveTo(x + 75, 500, x + 150, 720); ctx.fill();
                }
            } else if (bg === 'praia') {
                ctx.fillStyle = '#0288D1';
                for (let x = 0; x < 1280; x += 100) {
                    ctx.beginPath(); ctx.arc(x + 50, 600, 60, 0, Math.PI, true); ctx.fill();
                }
            } else if (bg === 'parque') {
                for (let x = 50; x < 1280; x += 200) {
                    ctx.fillStyle = '#2E7D32'; ctx.beginPath(); ctx.arc(x, 400, 60, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = '#5D4037'; ctx.fillRect(x - 10, 400, 20, 150);
                }
            } else if (bg === 'palco') {
                for (let x = 100; x < 1280; x += 150) {
                    ctx.fillStyle = `hsl(${(x * 3) % 360}, 80%, 60%)`;
                    ctx.beginPath(); ctx.arc(x, 200, 20, 0, Math.PI * 2); ctx.fill();
                }
            }
            scene.textures.addCanvas('bg_' + bg, canvas);
        });
    }

    static generateEffects(scene) {
        const dustCanvas = document.createElement('canvas');
        dustCanvas.width = 16; dustCanvas.height = 16;
        const dctx = dustCanvas.getContext('2d');
        dctx.fillStyle = 'rgba(200, 200, 200, 0.6)';
        dctx.beginPath(); dctx.arc(8, 8, 6, 0, Math.PI * 2); dctx.fill();
        scene.textures.addCanvas('particle_dust', dustCanvas);

        const starCanvas = document.createElement('canvas');
        starCanvas.width = 16; starCanvas.height = 16;
        const sctx = starCanvas.getContext('2d');
        sctx.fillStyle = '#FFE66D';
        sctx.beginPath(); sctx.arc(8, 8, 5, 0, Math.PI * 2); sctx.fill();
        scene.textures.addCanvas('particle_star', starCanvas);

        const noteCanvas = document.createElement('canvas');
        noteCanvas.width = 16; noteCanvas.height = 16;
        const nctx = noteCanvas.getContext('2d');
        nctx.fillStyle = '#4ECDC4'; nctx.font = '12px serif'; nctx.fillText('♪', 4, 12);
        scene.textures.addCanvas('particle_note', noteCanvas);
    }
}

// ============================================================================
// DADOS DOS NPCs
// ============================================================================
const NPC_DATABASE = [
    { id: 'ze_bike', name: 'Zé da Bike', type: 'bike', level: 1, x: 300, y: 500, 
      dialog: ['E aí, irmão!', 'Tá atrasado pro festival?', 'Pega esse atalho pela vila!'] },
    { id: 'dona_lenda', name: 'Dona Lenda', type: 'old', level: 1, x: 800, y: 500,
      dialog: ['Quem corre demais...', '...esquece de viver, meu filho.', 'Mas hoje, corre mesmo!'] },
    { id: 'rasta_leo', name: 'Rasta Leo', type: 'rasta', level: 1, x: 1200, y: 500,
      dialog: ['Perdi meu violão!', 'Se achar por aí, me avisa.', 'A música é a alma do festival!'] },
    { id: 'bia_grafite', name: 'Bia Grafite', type: 'artist', level: 1, x: 1600, y: 500,
      dialog: ['Arte é liberdade!', 'A cidade é nossa tela.', 'Boa sorte no festival!'] },
    { id: 'surfista_karl', name: 'Surfista Karl', type: 'surfer', level: 1, x: 2000, y: 500,
      dialog: ['Onda grande hoje, irmão!', 'Pega meu skate emprestado.', 'Vai precisar de velocidade!'] },
    { id: 'dj_bambu', name: 'DJ Bambu', type: 'dj', level: 2, x: 400, y: 500,
      dialog: ['O som tá ligado!', 'Sente o ritmo da cidade.', 'O festival te espera!'] },
    { id: 'capitao_radical', name: 'Capitão Radical', type: 'captain', level: 2, x: 900, y: 500,
      dialog: ['Show de manobra!', 'Você tem estilo, garoto.', 'Mantém o equilíbrio!'] },
    { id: 'dona_dog', name: 'Dona Dog', type: 'doglady', level: 2, x: 1400, y: 500,
      dialog: ['Meus cachorros sumiram!', 'Eles adoram correr.', 'Se ver eles, manda pra cá!'] },
    { id: 'menino_bolha', name: 'Menino Bolha', type: 'kid', level: 2, x: 1800, y: 500,
      dialog: ['Quer trocar adesivos?', 'Tenho uns raros aqui.', 'Colecionar é vida!'] },
    { id: 'policial_paz', name: 'Policial Paz', type: 'police', level: 2, x: 2200, y: 500,
      dialog: ['Tudo tranquilo por aqui.', 'Pode andar de skate à vontade.', 'Bom festival pra você!'] },
    { id: 'vendedor_joao', name: 'Vendedor João', type: 'bike', level: 3, x: 500, y: 700,
      dialog: ['Churros quentinhos!', 'Hoje só vendo, não entrego.', 'Tô sem bike!'] },
    { id: 'artista_minimo', name: 'Artista Mínimo', type: 'artist', level: 3, x: 1000, y: 700,
      dialog: ['A plateia me abandonou!', 'Preciso de alguém pra assistir.', 'Arte precisa de público!'] },
    { id: 'gari_estrela', name: 'Gari Estrela', type: 'rasta', level: 3, x: 1500, y: 700,
      dialog: ['Vi algo brilhante cair.', 'Deve estar no bueiro ali.', 'Cuidado ao pegar!'] },
    { id: 'motorista_turbo', name: 'Motorista Turbo', type: 'captain', level: 3, x: 2000, y: 700,
      dialog: ['Meu táxi quebrou!', 'Preciso de uma peça.', 'Você é mecânico?'] },
    { id: 'professora_luz', name: 'Professora Luz', type: 'old', level: 3, x: 2500, y: 700,
      dialog: ['Estou perdida!', 'O festival é pra lá?', 'Me acompanha um pouco?'] },
    { id: 'salvavidas', name: 'Salva-Vidas Tubarão', type: 'surfer', level: 4, x: 400, y: 500,
      dialog: ['Ondas perigosas hoje!', 'Cuidado na água.', 'Mas o surf tá ótimo!'] },
    { id: 'coqueiro_ze', name: 'Coqueiro Zé', type: 'rasta', level: 4, x: 900, y: 300,
      dialog: ['Subi aqui pra pensar.', 'A vista é incrível.', 'Vê se não bate na cabeça!'] },
    { id: 'pescador_lua', name: 'Pescador Lua', type: 'captain', level: 4, x: 1400, y: 500,
      dialog: ['Os peixes não mordem.', 'Deve ser o festival atraindo eles.', 'Paciência é tudo!'] },
    { id: 'yoga_mae', name: 'Yoga Mãe Terra', type: 'old', level: 4, x: 1900, y: 500,
      dialog: ['Respira fundo...', 'Sente a energia da terra.', 'Namastê, viajante!'] },
    { id: 'vendedor_kibe', name: 'Vendedor Kibe', type: 'bike', level: 4, x: 2400, y: 500,
      dialog: ['Salgados fresquinhos!', 'Troco por tickets do festival.', 'Bom apetite!'] },
    { id: 'guarda_florestal', name: 'Guarda Florestal', type: 'police', level: 5, x: 500, y: 700,
      dialog: ['Proteja a natureza!', 'Não deixe lixo pelo caminho.', 'O parque agradece!'] },
    { id: 'biologa_semente', name: 'Bióloga Semente', type: 'artist', level: 5, x: 1000, y: 700,
      dialog: ['Flores raras por aqui.', 'Cuidado onde pisa.', 'A natureza é frágil!'] },
    { id: 'indio_sabio', name: 'Índio Sábio', type: 'rasta', level: 5, x: 1500, y: 700,
      dialog: ['Os ancestrais vigiam.', 'Siga com respeito.', 'A terra é de todos!'] },
    { id: 'camping_galera', name: 'Camping Galera', type: 'kid', level: 5, x: 2000, y: 700,
      dialog: ['Precisamos de lenha!', 'A noite vai ser fria.', 'Ajuda a gente?'] },
    { id: 'macaco_joao', name: 'Macaco João', type: 'surfer', level: 5, x: 2500, y: 300,
      dialog: ['Uu uu aa aa!', '(Ele aponta para cima)', 'Deve ter bananas lá!'] },
    { id: 'organizador', name: 'Organizador Fest', type: 'captain', level: 6, x: 600, y: 700,
      dialog: ['O palco tá caindo!', 'Preciso de ajuda urgente.', 'Você é forte!'] },
    { id: 'tecnico_som', name: 'Técnico Som', type: 'dj', level: 6, x: 1100, y: 700,
      dialog: ['Cabos everywhere!', 'Sem som não tem festival.', 'Me ajuda a organizar?'] },
    { id: 'cozinheira_raiz', name: 'Cozinheira Raiz', type: 'old', level: 6, x: 1600, y: 700,
      dialog: ['Falta ingredientes!', 'A galera tá com fome.', 'Tem algo aí pra doar?'] },
    { id: 'bartender_onda', name: 'Bartender Onda', type: 'surfer', level: 6, x: 2100, y: 700,
      dialog: ['Copos quebrados!', 'Preciso de novos urgentemente.', 'O bar não pode parar!'] },
    { id: 'porteiro_guarda', name: 'Porteiro Guarda', type: 'police', level: 6, x: 2600, y: 700,
      dialog: ['Portões fecham às 4:20!', 'Corre que ainda dá tempo.', 'Bem-vindo ao festival!'] }
];

// ============================================================================
// DADOS DAS FASES
// ============================================================================
function createLevelData(levelIndex) {
    const configs = [
        { name: 'Bairro Residencial', theme: 'bairro', tileType: 'grass', bgm: 'reggae', width: 3000, height: 800, px: 100, py: 500 },
        { name: 'Praça de Skate', theme: 'skate', tileType: 'stone', bgm: 'surf', width: 3500, height: 800, px: 100, py: 500 },
        { name: 'Centro da Cidade', theme: 'centro', tileType: 'metal', bgm: 'funk', width: 4000, height: 900, px: 100, py: 700 },
        { name: 'Praia', theme: 'praia', tileType: 'sand', bgm: 'surf', width: 3500, height: 800, px: 100, py: 500 },
        { name: 'Parque Ecológico', theme: 'parque', tileType: 'grass', bgm: 'reggae', width: 4000, height: 900, px: 100, py: 700 },
        { name: 'Camping do Festival', theme: 'camping', tileType: 'dirt', bgm: 'reggae', width: 3500, height: 800, px: 100, py: 500 },
        { name: 'Palco Principal', theme: 'palco', tileType: 'wood', bgm: 'funk', width: 3000, height: 800, px: 100, py: 500 }
    ];
    const cfg = configs[levelIndex] || configs[0];

    // Gera plataformas proceduralmente
    const platforms = [{ x: 0, y: cfg.height - 100, w: cfg.width, h: 32 }];
    const movingPlatforms = [];
    const collectibles = [];
    const enemies = [];
    const npcs = [];
    const checkpoints = [];
    const lives = [];

    const groundY = cfg.height - 100;
    const sectionWidth = cfg.width / 10;

    for (let i = 1; i < 10; i++) {
        const sx = i * sectionWidth;
        const py = groundY - 100 - Math.random() * 200;
        platforms.push({ x: sx, y: py, w: 100 + Math.random() * 100, h: 32 });

        if (Math.random() > 0.5) {
            collectibles.push({ type: ['bone','disco','adesivo','fita','poster','oculos','camiseta','instrumento','pulseira','ticket'][Math.floor(Math.random()*10)], x: sx + 50, y: py - 50 });
        }
        if (levelIndex >= 1 && Math.random() > 0.6) {
            const enemyTypes = ['patinador','vendedor','cachorro','gaivota','caranguejo','macaco'];
            enemies.push({ type: enemyTypes[Math.min(levelIndex, enemyTypes.length-1)], x: sx + 100, y: groundY - 32, patrol: 100 + Math.random() * 150 });
        }
        if (i === 3 || i === 7) {
            checkpoints.push(sx);
            lives.push({ x: sx + 50, y: py - 100 });
        }
        if (Math.random() > 0.7) {
            movingPlatforms.push({ x: sx + 50, y: py - 150, w: 100, h: 16, distance: 100 + Math.random()*100, speed: 80 + Math.random()*60, axis: Math.random() > 0.5 ? 'x' : 'y' });
        }
    }

    // NPCs específicos da fase
    const levelNPCs = NPC_DATABASE.filter(n => n.level === levelIndex + 1);
    levelNPCs.forEach(npc => {
        npcs.push(npc.id);
    });

    return {
        name: cfg.name,
        theme: cfg.theme,
        tileType: cfg.tileType,
        bgm: cfg.bgm,
        width: cfg.width,
        height: cfg.height,
        playerStart: { x: cfg.px, y: cfg.py },
        platforms: platforms,
        movingPlatforms: movingPlatforms,
        collectibles: collectibles,
        enemies: enemies,
        npcs: npcs,
        checkpoints: checkpoints,
        lives: lives,
        goal: { x: cfg.width - 150, y: groundY - 50 }
    };
}

// ============================================================================
// SCENE: BOOT (Geração de Assets)
// ============================================================================
class BootScene extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }); }
    create() {
        AssetGenerator.generateAll(this);
        this.scene.start('PreloadScene');
    }
}

// ============================================================================
// SCENE: PRELOAD
// ============================================================================
class PreloadScene extends Phaser.Scene {
    constructor() { super({ key: 'PreloadScene' }); }
    create() {
        const { width, height } = this.scale;
        this.add.rectangle(width/2, height/2, width, height, 0x1a1a2e);
        this.add.text(width/2, height/2 - 50, 'MISSÃO 4:20', { fontSize: '48px', fontFamily: 'Courier New', color: '#4ECDC4', fontStyle: 'bold' }).setOrigin(0.5);

        const progressBar = this.add.rectangle(width/2, height/2 + 20, 0, 20, 0x4ECDC4).setOrigin(0, 0.5);
        const progressBg = this.add.rectangle(width/2, height/2 + 20, 400, 20, 0x333333).setOrigin(0.5);
        progressBar.x = width/2 - 200;

        let progress = 0;
        const interval = setInterval(() => {
            progress += 0.05;
            progressBar.width = Math.min(progress * 400, 400);
            if (progress >= 1) {
                clearInterval(interval);
                this.time.delayedCall(500, () => this.scene.start('MainMenuScene'));
            }
        }, 50);
    }
}

// ============================================================================
// SCENE: MAIN MENU
// ============================================================================
class MainMenuScene extends Phaser.Scene {
    constructor() { super({ key: 'MainMenuScene' }); }
    create() {
        audioManager.resume();
        audioManager.startBGM('reggae');
        const { width, height } = this.scale;

        this.add.image(width/2, height/2, 'bg_bairro').setDisplaySize(width, height);

        // Partículas de fundo
        const particles = this.add.particles(0, 0, 'particle_star', {
            x: { min: 0, max: width },
            y: { min: 0, max: height },
            lifespan: 3000,
            speedY: { min: -20, max: -50 },
            scale: { start: 0.5, end: 0 },
            quantity: 2,
            frequency: 200
        });

        this.add.image(width/2, 150, 'logo').setScale(0.8);

        this.add.text(width/2, 280, 'AVENTURA, LIBERDADE E CULTURA', {
            fontSize: '18px', fontFamily: 'Courier New', color: '#FFE66D'
        }).setOrigin(0.5);

        const save = SaveSystem.load();
        const buttons = [
            { text: save.unlockedLevel > 1 ? 'CONTINUAR' : 'NOVO JOGO', scene: 'GameScene', data: { level: save.unlockedLevel } },
            { text: 'SELECIONAR FASE', scene: 'LevelSelectScene' },
            { text: 'RANKING', scene: 'RankingScene' },
            { text: 'OPÇÕES', scene: 'SettingsScene' }
        ];

        buttons.forEach((btn, i) => {
            const y = 380 + i * 70;
            const bg = this.add.image(width/2, y, 'btn_green').setInteractive({ useHandCursor: true });
            const txt = this.add.text(width/2, y, btn.text, {
                fontSize: '24px', fontFamily: 'Courier New', color: '#FFF', fontStyle: 'bold'
            }).setOrigin(0.5);

            bg.on('pointerover', () => { bg.setScale(1.05); txt.setScale(1.05); });
            bg.on('pointerout', () => { bg.setScale(1); txt.setScale(1); });
            bg.on('pointerdown', () => {
                audioManager.playCollect();
                if (btn.data) this.scene.start(btn.scene, btn.data);
                else this.scene.start(btn.scene);
            });
        });

        this.add.text(width/2, height - 30, '© 2026 Missão 4:20 Studios | HTML5 + Phaser 3', {
            fontSize: '12px', fontFamily: 'Courier New', color: '#888'
        }).setOrigin(0.5);
    }
}

// ============================================================================
// SCENE: LEVEL SELECT
// ============================================================================
class LevelSelectScene extends Phaser.Scene {
    constructor() { super({ key: 'LevelSelectScene' }); }
    create() {
        const { width, height } = this.scale;
        this.add.rectangle(width/2, height/2, width, height, 0x1a1a2e);

        this.add.text(width/2, 60, 'MAPA DO MUNDO', {
            fontSize: '36px', fontFamily: 'Courier New', color: '#4ECDC4', fontStyle: 'bold'
        }).setOrigin(0.5);

        const levels = [
            'Bairro Residencial', 'Praça de Skate', 'Centro da Cidade',
            'Praia', 'Parque Ecológico', 'Camping do Festival', 'Palco Principal'
        ];
        const save = SaveSystem.load();

        levels.forEach((name, i) => {
            const x = 150 + (i % 3) * 350;
            const y = 180 + Math.floor(i / 3) * 200;
            const unlocked = i < save.unlockedLevel;

            const bg = this.add.rectangle(x, y, 300, 150, unlocked ? 0x2E8B57 : 0x333333)
                .setStrokeStyle(3, unlocked ? 0x4ECDC4 : 0x555555)
                .setInteractive(unlocked ? { useHandCursor: true } : false);

            this.add.text(x, y - 30, (i + 1) + '. ' + name, {
                fontSize: '18px', fontFamily: 'Courier New', color: unlocked ? '#FFF' : '#666', fontStyle: 'bold'
            }).setOrigin(0.5);

            if (save.rankings[i + 1]) {
                const r = save.rankings[i + 1];
                this.add.text(x, y + 10, 'Rank: ' + r.rank + ' | Score: ' + r.score, {
                    fontSize: '14px', fontFamily: 'Courier New', color: '#FFE66D'
                }).setOrigin(0.5);
            }

            if (unlocked) {
                bg.on('pointerover', () => bg.setFillStyle(0x3DAB69));
                bg.on('pointerout', () => bg.setFillStyle(0x2E8B57));
                bg.on('pointerdown', () => {
                    audioManager.playCollect();
                    this.scene.start('GameScene', { level: i + 1 });
                });
            } else {
                this.add.text(x, y + 20, '🔒 BLOQUEADO', {
                    fontSize: '14px', fontFamily: 'Courier New', color: '#666'
                }).setOrigin(0.5);
            }
        });

        this.createBackButton();
    }
    createBackButton() {
        const { width, height } = this.scale;
        const btn = this.add.image(width/2, height - 60, 'btn_green').setInteractive({ useHandCursor: true });
        const txt = this.add.text(width/2, height - 60, 'VOLTAR', {
            fontSize: '20px', fontFamily: 'Courier New', color: '#FFF', fontStyle: 'bold'
        }).setOrigin(0.5);
        btn.on('pointerdown', () => this.scene.start('MainMenuScene'));
    }
}

// ============================================================================
// SCENE: RANKING
// ============================================================================
class RankingScene extends Phaser.Scene {
    constructor() { super({ key: 'RankingScene' }); }
    create() {
        const { width, height } = this.scale;
        this.add.rectangle(width/2, height/2, width, height, 0x1a1a2e);

        this.add.text(width/2, 60, 'RANKING LOCAL', {
            fontSize: '36px', fontFamily: 'Courier New', color: '#4ECDC4', fontStyle: 'bold'
        }).setOrigin(0.5);

        const save = SaveSystem.load();
        const levels = [
            'Bairro Residencial', 'Praça de Skate', 'Centro da Cidade',
            'Praia', 'Parque Ecológico', 'Camping do Festival', 'Palco Principal'
        ];

        let hasData = false;
        levels.forEach((name, i) => {
            const r = save.rankings[i + 1];
            if (r) {
                hasData = true;
                const y = 140 + i * 70;
                this.add.text(width/2 - 200, y, (i + 1) + '. ' + name, {
                    fontSize: '18px', fontFamily: 'Courier New', color: '#FFF'
                }).setOrigin(0, 0.5);
                this.add.text(width/2 + 50, y, 'Rank: ' + r.rank, {
                    fontSize: '18px', fontFamily: 'Courier New', color: '#FFE66D', fontStyle: 'bold'
                }).setOrigin(0, 0.5);
                this.add.text(width/2 + 200, y, 'Score: ' + r.score, {
                    fontSize: '18px', fontFamily: 'Courier New', color: '#4ECDC4'
                }).setOrigin(0, 0.5);
            }
        });

        if (!hasData) {
            this.add.text(width/2, height/2, 'Nenhum ranking ainda.
Jogue as fases!', {
                fontSize: '20px', fontFamily: 'Courier New', color: '#888', align: 'center'
            }).setOrigin(0.5);
        }

        this.add.text(width/2, height - 100, 'Conquistas: ' + save.achievements.length + '/20', {
            fontSize: '20px', fontFamily: 'Courier New', color: '#FFE66D'
        }).setOrigin(0.5);

        const clearBtn = this.add.image(width/2, height - 50, 'btn_green').setInteractive({ useHandCursor: true });
        this.add.text(width/2, height - 50, 'LIMPAR DADOS', {
            fontSize: '16px', fontFamily: 'Courier New', color: '#FFF'
        }).setOrigin(0.5);
        clearBtn.on('pointerdown', () => {
            localStorage.removeItem('missao420_save');
            this.scene.restart();
        });

        this.createBackButton();
    }
    createBackButton() {
        const { width, height } = this.scale;
        const btn = this.add.image(100, height - 50, 'btn_green').setScale(0.6).setInteractive({ useHandCursor: true });
        this.add.text(100, height - 50, 'VOLTAR', {
            fontSize: '16px', fontFamily: 'Courier New', color: '#FFF'
        }).setOrigin(0.5);
        btn.on('pointerdown', () => this.scene.start('MainMenuScene'));
    }
}

// ============================================================================
// SCENE: SETTINGS
// ============================================================================
class SettingsScene extends Phaser.Scene {
    constructor() { super({ key: 'SettingsScene' }); }
    create() {
        const { width, height } = this.scale;
        this.add.rectangle(width/2, height/2, width, height, 0x1a1a2e);

        this.add.text(width/2, 80, 'OPÇÕES', {
            fontSize: '36px', fontFamily: 'Courier New', color: '#4ECDC4', fontStyle: 'bold'
        }).setOrigin(0.5);

        const save = SaveSystem.load();

        // SFX Toggle
        const sfxY = 200;
        this.add.text(width/2 - 100, sfxY, 'SOM (SFX):', {
            fontSize: '24px', fontFamily: 'Courier New', color: '#FFF'
        }).setOrigin(1, 0.5);
        const sfxBtn = this.add.rectangle(width/2 + 50, sfxY, 120, 40, save.settings.sfx ? 0x4ECDC4 : 0x666666)
            .setInteractive({ useHandCursor: true });
        const sfxTxt = this.add.text(width/2 + 50, sfxY, save.settings.sfx ? 'LIGADO' : 'DESLIGADO', {
            fontSize: '18px', fontFamily: 'Courier New', color: '#FFF', fontStyle: 'bold'
        }).setOrigin(0.5);
        sfxBtn.on('pointerdown', () => {
            save.settings.sfx = !save.settings.sfx;
            audioManager.sfxEnabled = save.settings.sfx;
            sfxBtn.setFillStyle(save.settings.sfx ? 0x4ECDC4 : 0x666666);
            sfxTxt.setText(save.settings.sfx ? 'LIGADO' : 'DESLIGADO');
            SaveSystem.save(save);
        });

        // Music Toggle
        const musicY = 280;
        this.add.text(width/2 - 100, musicY, 'MÚSICA:', {
            fontSize: '24px', fontFamily: 'Courier New', color: '#FFF'
        }).setOrigin(1, 0.5);
        const musicBtn = this.add.rectangle(width/2 + 50, musicY, 120, 40, save.settings.music ? 0x4ECDC4 : 0x666666)
            .setInteractive({ useHandCursor: true });
        const musicTxt = this.add.text(width/2 + 50, musicY, save.settings.music ? 'LIGADO' : 'DESLIGADO', {
            fontSize: '18px', fontFamily: 'Courier New', color: '#FFF', fontStyle: 'bold'
        }).setOrigin(0.5);
        musicBtn.on('pointerdown', () => {
            save.settings.music = !save.settings.music;
            audioManager.musicEnabled = save.settings.music;
            if (!save.settings.music) audioManager.stopBGM();
            else audioManager.startBGM('reggae');
            musicBtn.setFillStyle(save.settings.music ? 0x4ECDC4 : 0x666666);
            musicTxt.setText(save.settings.music ? 'LIGADO' : 'DESLIGADO');
            SaveSystem.save(save);
        });

        // Controles
        this.add.text(width/2, 380, 'CONTROLES DESKTOP:', {
            fontSize: '20px', fontFamily: 'Courier New', color: '#FFE66D', fontStyle: 'bold'
        }).setOrigin(0.5);
        const controls = [
            '← → / A D : Mover', 'ESPAÇO : Pulo / Pulo Duplo',
            'SHIFT : Dash', 'S / ↓ : Agachar', 'E / Z : Interagir', 'ESC / P : Pause'
        ];
        controls.forEach((c, i) => {
            this.add.text(width/2, 420 + i * 28, c, {
                fontSize: '16px', fontFamily: 'Courier New', color: '#AAA'
            }).setOrigin(0.5);
        });

        this.createBackButton();
    }
    createBackButton() {
        const { width, height } = this.scale;
        const btn = this.add.image(width/2, height - 60, 'btn_green').setInteractive({ useHandCursor: true });
        this.add.text(width/2, height - 60, 'VOLTAR', {
            fontSize: '20px', fontFamily: 'Courier New', color: '#FFF', fontStyle: 'bold'
        }).setOrigin(0.5);
        btn.on('pointerdown', () => this.scene.start('MainMenuScene'));
    }
}

// ============================================================================
// SCENE: GAME (Fase Principal)
// ============================================================================
class GameScene extends Phaser.Scene {
    constructor() { super({ key: 'GameScene' }); }

    init(data) {
        this.levelIndex = (data && data.level) ? data.level - 1 : 0;
        this.levelData = createLevelData(this.levelIndex);
        this.startTime = Date.now();
        this.collected = 0;
        this.totalCollectibles = this.levelData.collectibles.length;
        this.lives = 3;
        this.maxLives = 3;
        this.isPaused = false;
        this.isGameOver = false;
        this.canDash = true;
        this.dashCooldown = 0;
        this.canDoubleJump = false;
        this.hasSkate = false;
        this.invincible = false;
        this.checkpointPos = { x: this.levelData.playerStart.x, y: this.levelData.playerStart.y };
        this.nearNPC = null;
        this.dialogIndex = 0;
        this.showingDialog = false;
        this.mobileInput = { left: false, right: false, jump: false, dash: false, interact: false };
    }

    create() {
        audioManager.resume();
        audioManager.startBGM(this.levelData.bgm);

        const { width, height } = this.scale;
        const ld = this.levelData;

        // Background
        this.add.image(width/2, height/2, 'bg_' + ld.theme)
            .setDisplaySize(ld.width, ld.height)
            .setScrollFactor(0.3);

        // World bounds
        this.physics.world.setBounds(0, 0, ld.width, ld.height);

        // Platforms group
        this.platforms = this.physics.add.staticGroup();
        ld.platforms.forEach(p => {
            const tile = this.platforms.create(p.x + p.w/2, p.y + p.h/2, 'tile_' + ld.tileType);
            tile.setDisplaySize(p.w, p.h);
            tile.body.setSize(p.w, p.h);
        });

        // Moving platforms
        this.movingPlatforms = this.physics.add.group({ allowGravity: false, immovable: true });
        ld.movingPlatforms.forEach(mp => {
            const plat = this.movingPlatforms.create(mp.x, mp.y, 'platform');
            plat.setDisplaySize(mp.w, mp.h);
            plat.body.setSize(mp.w, mp.h);
            plat.startX = mp.x; plat.startY = mp.y;
            plat.distance = mp.distance; plat.speed = mp.speed; plat.axis = mp.axis;
            plat.direction = 1;
        });

        // Player
        this.player = this.physics.add.sprite(ld.playerStart.x, ld.playerStart.y, 'player_idle');
        this.player.setCollideWorldBounds(true);
        this.player.setSize(20, 28);
        this.player.setOffset(6, 4);
        this.player.setBounce(0.1);
        this.player.setDragX(800);
        this.player.body.setMaxVelocity(400, 600);

        // Collisions
        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.collider(this.player, this.movingPlatforms, (player, plat) => {
            if (plat.axis === 'x') player.x += plat.body.velocity.x * this.game.loop.delta / 1000;
            if (plat.axis === 'y') player.y += plat.body.velocity.y * this.game.loop.delta / 1000;
        });

        // Collectibles
        this.collectibles = this.physics.add.group({ allowGravity: false });
        ld.collectibles.forEach((c, i) => {
            const item = this.collectibles.create(c.x, c.y, 'collect_' + c.type);
            item.setSize(20, 20);
            item.collectId = c.type + '_' + i;
            item.collectType = c.type;
            this.tweens.add({ targets: item, y: c.y - 10, duration: 1000 + Math.random() * 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        });
        this.physics.add.overlap(this.player, this.collectibles, this.collectItem, null, this);

        // Enemies
        this.enemies = this.physics.add.group();
        ld.enemies.forEach(e => {
            const enemy = this.enemies.create(e.x, e.y, 'enemy_' + e.type);
            enemy.setSize(24, 24);
            enemy.setBounce(1);
            enemy.setCollideWorldBounds(true);
            enemy.patrolStart = e.x;
            enemy.patrolDistance = e.patrol;
            enemy.patrolDirection = 1;
            enemy.enemyType = e.type;
            enemy.setVelocityX(50);
        });
        this.physics.add.collider(this.enemies, this.platforms);
        this.physics.add.collider(this.player, this.enemies, this.hitEnemy, null, this);

        // NPCs
        this.npcSprites = {};
        this.npcGroup = this.physics.add.group({ allowGravity: false, immovable: true });
        ld.npcs.forEach(npcId => {
            const npcData = NPC_DATABASE.find(n => n.id === npcId);
            if (npcData) {
                const npc = this.npcGroup.create(npcData.x, npcData.y, 'npc_' + npcData.type);
                npc.setSize(24, 40);
                npc.npcData = npcData;
                this.npcSprites[npcId] = npc;
                const indicator = this.add.text(npc.x, npc.y - 50, '💬', { fontSize: '20px' }).setOrigin(0.5);
                this.tweens.add({ targets: indicator, y: npc.y - 60, duration: 800, yoyo: true, repeat: -1 });
                npc.indicator = indicator;
            }
        });

        // Checkpoints
        this.checkpoints = this.physics.add.group({ allowGravity: false, immovable: true });
        ld.checkpoints.forEach(cx => {
            const cp = this.checkpoints.create(cx, ld.height - 132, 'checkpoint_off');
            cp.activated = false;
            cp.setSize(20, 40);
        });
        this.physics.add.overlap(this.player, this.checkpoints, this.activateCheckpoint, null, this);

        // Lives
        this.lifeItems = this.physics.add.group({ allowGravity: false });
        ld.lives.forEach(l => {
            const life = this.lifeItems.create(l.x, l.y, 'life');
            life.setSize(20, 20);
            this.tweens.add({ targets: life, y: l.y - 8, duration: 800, yoyo: true, repeat: -1 });
        });
        this.physics.add.overlap(this.player, this.lifeItems, this.collectLife, null, this);

        // Goal
        this.goal = this.physics.add.sprite(ld.goal.x, ld.goal.y, 'particle_star');
        this.goal.setSize(40, 60);
        this.goal.setDisplaySize(40, 60);
        this.goal.setTint(0xFFE66D);
        this.physics.add.overlap(this.player, this.goal, this.reachGoal, null, this);

        // Particles
        this.dustParticles = this.add.particles(0, 0, 'particle_dust', {
            lifespan: 400, speed: { min: 20, max: 60 }, scale: { start: 0.5, end: 0 },
            gravityY: 100, quantity: 1, emitting: false
        });
        this.starParticles = this.add.particles(0, 0, 'particle_star', {
            lifespan: 800, speed: { min: 50, max: 150 }, scale: { start: 0.8, end: 0 },
            gravityY: -50, quantity: 5, emitting: false
        });

        // Camera
        this.cameras.main.setBounds(0, 0, ld.width, ld.height);
        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        this.cameras.main.setDeadzone(100, 50);

        // Input
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
            dash: Phaser.Input.Keyboard.KeyCodes.SHIFT,
            interact: Phaser.Input.Keyboard.KeyCodes.E,
            pause: Phaser.Input.Keyboard.KeyCodes.ESC
        });
        this.input.keyboard.on('keydown-ESC', () => this.togglePause());
        this.input.keyboard.on('keydown-P', () => this.togglePause());

        // Mobile controls
        this.setupMobileControls();

        // UI Overlay
        this.scene.launch('UIScene', { gameScene: this });

        // Dialog overlay
        this.dialogBg = this.add.rectangle(width/2, height - 100, width - 40, 120, 0x000000, 0.85)
            .setScrollFactor(0).setDepth(100).setVisible(false);
        this.dialogText = this.add.text(width/2, height - 100, '', {
            fontSize: '18px', fontFamily: 'Courier New', color: '#FFF', align: 'center', wordWrap: { width: width - 80 }
        }).setScrollFactor(0).setDepth(101).setOrigin(0.5).setVisible(false);
        this.dialogName = this.add.text(40, height - 160, '', {
            fontSize: '16px', fontFamily: 'Courier New', color: '#4ECDC4', fontStyle: 'bold'
        }).setScrollFactor(0).setDepth(101).setVisible(false);
        this.dialogContinue = this.add.text(width - 60, height - 60, '▼', {
            fontSize: '24px', fontFamily: 'Courier New', color: '#FFE66D'
        }).setScrollFactor(0).setDepth(101).setOrigin(0.5).setVisible(false);

        // Checkpoint notification
        this.cpText = this.add.text(width/2, height/2 - 100, 'CHECKPOINT!', {
            fontSize: '28px', fontFamily: 'Courier New', color: '#4ECDC4', fontStyle: 'bold'
        }).setScrollFactor(0).setDepth(100).setOrigin(0.5).setAlpha(0);
    }

    setupMobileControls() {
        const btnLeft = document.getElementById('btn-left');
        const btnRight = document.getElementById('btn-right');
        const btnJump = document.getElementById('btn-jump');
        const btnDash = document.getElementById('btn-dash');
        const btnInteract = document.getElementById('btn-interact');
        if (!btnLeft) return;

        const addTouch = (elem, key) => {
            elem.addEventListener('touchstart', (e) => { e.preventDefault(); this.mobileInput[key] = true; });
            elem.addEventListener('touchend', (e) => { e.preventDefault(); this.mobileInput[key] = false; });
            elem.addEventListener('mousedown', () => { this.mobileInput[key] = true; });
            elem.addEventListener('mouseup', () => { this.mobileInput[key] = false; });
        };
        addTouch(btnLeft, 'left'); addTouch(btnRight, 'right');
        addTouch(btnJump, 'jump'); addTouch(btnDash, 'dash'); addTouch(btnInteract, 'interact');
    }

    update(time, delta) {
        if (this.isPaused || this.isGameOver || this.showingDialog) return;

        const player = this.player;
        const onGround = player.body.blocked.down || player.body.touching.down;
        const onWall = player.body.blocked.left || player.body.blocked.right;

        // Moving platforms
        this.movingPlatforms.children.entries.forEach(plat => {
            if (plat.axis === 'x') {
                plat.x += plat.speed * plat.direction * delta / 1000;
                if (Math.abs(plat.x - plat.startX) > plat.distance) plat.direction *= -1;
            } else {
                plat.y += plat.speed * plat.direction * delta / 1000;
                if (Math.abs(plat.y - plat.startY) > plat.distance) plat.direction *= -1;
            }
            plat.body.updateFromGameObject();
        });

        // Enemy patrol
        this.enemies.children.entries.forEach(enemy => {
            if (Math.abs(enemy.x - enemy.patrolStart) > enemy.patrolDistance) {
                enemy.patrolDirection *= -1;
                enemy.setVelocityX(50 * enemy.patrolDirection);
                enemy.setFlipX(enemy.patrolDirection < 0);
            }
        });

        // Input
        const left = this.cursors.left.isDown || this.wasd.left.isDown || this.mobileInput.left;
        const right = this.cursors.right.isDown || this.wasd.right.isDown || this.mobileInput.right;
        const jump = Phaser.Input.Keyboard.JustDown(this.cursors.up) || Phaser.Input.Keyboard.JustDown(this.wasd.jump) || this.mobileInput.jump;
        const jumpHeld = this.cursors.up.isDown || this.wasd.jump.isDown || this.mobileInput.jump;
        const dash = Phaser.Input.Keyboard.JustDown(this.wasd.dash) || this.mobileInput.dash;
        const down = this.cursors.down.isDown || this.wasd.down.isDown;
        const interact = Phaser.Input.Keyboard.JustDown(this.wasd.interact) || this.mobileInput.interact;

        const speed = this.hasSkate ? 250 : 180;
        const maxSpeed = this.hasSkate ? 500 : 350;

        if (left) {
            player.setAccelerationX(-speed * 10);
            player.setFlipX(true);
            if (onGround && Math.abs(player.body.velocity.x) > 50) {
                player.anims.play('player_run', true);
                if (Math.random() > 0.8) this.emitDust();
            }
        } else if (right) {
            player.setAccelerationX(speed * 10);
            player.setFlipX(false);
            if (onGround && Math.abs(player.body.velocity.x) > 50) {
                player.anims.play('player_run', true);
                if (Math.random() > 0.8) this.emitDust();
            }
        } else {
            player.setAccelerationX(0);
            player.setVelocityX(player.body.velocity.x * 0.85);
            if (onGround) player.anims.play('player_idle', true);
        }

        if (player.body.velocity.x > maxSpeed) player.setVelocityX(maxSpeed);
        if (player.body.velocity.x < -maxSpeed) player.setVelocityX(-maxSpeed);

        if (dash && this.canDash && !onWall) this.performDash();

        if (jump) {
            if (onGround) {
                player.setVelocityY(-450);
                this.canDoubleJump = true;
                audioManager.playJump();
                this.emitDust();
                player.anims.play('player_jump', true);
            } else if (onWall) {
                player.setVelocityY(-400);
                player.setVelocityX(player.body.blocked.left ? 300 : -300);
                audioManager.playJump();
                player.anims.play('player_jump', true);
            } else if (this.canDoubleJump) {
                player.setVelocityY(-400);
                this.canDoubleJump = false;
                audioManager.playDoubleJump();
                this.emitStarParticles(player.x, player.y);
                player.anims.play('player_jump', true);
            }
        }

        if (!jumpHeld && player.body.velocity.y < -100) {
            player.setVelocityY(player.body.velocity.y * 0.8);
        }

        if (down && onGround && Math.abs(player.body.velocity.x) > 100) {
            player.anims.play('player_slide', true);
            player.body.setSize(28, 16);
            player.body.setOffset(2, 16);
        } else if (!down) {
            player.body.setSize(20, 28);
            player.body.setOffset(6, 4);
        }

        if (!onGround && !onWall) {
            if (player.body.velocity.y < 0) player.anims.play('player_jump', true);
            else player.anims.play('player_fall', true);
        }

        // NPC interaction
        this.nearNPC = null;
        this.npcGroup.children.entries.forEach(npc => {
            const dist = Phaser.Math.Distance.Between(player.x, player.y, npc.x, npc.y);
            if (dist < 60) {
                this.nearNPC = npc.npcData;
                npc.indicator.setVisible(false);
            } else {
                npc.indicator.setVisible(true);
            }
        });

        if (interact && this.nearNPC && !this.showingDialog) {
            this.startDialog(this.nearNPC);
        }

        if (player.y > this.levelData.height + 100) this.playerDie();

        const speedRatio = Math.abs(player.body.velocity.x) / 400;
        const targetZoom = 1 - speedRatio * 0.15;
        this.cameras.main.setZoom(Phaser.Math.Linear(this.cameras.main.zoom, targetZoom, 0.05));

        if (this.dashCooldown > 0) {
            this.dashCooldown -= delta;
            if (this.dashCooldown <= 0) this.canDash = true;
        }
    }

    performDash() {
        this.canDash = false;
        this.dashCooldown = 800;
        const direction = this.player.flipX ? -1 : 1;
        this.player.setVelocityX(600 * direction);
        this.player.setVelocityY(0);
        this.player.anims.play('player_dash', true);
        audioManager.playDash();
        for (let i = 0; i < 5; i++) {
            const p = this.add.circle(this.player.x - direction * 20, this.player.y + (Math.random() - 0.5) * 20, 4, 0x4ECDC4);
            this.tweens.add({ targets: p, alpha: 0, scale: 0, duration: 300, onComplete: () => p.destroy() });
        }
        this.time.delayedCall(200, () => {
            this.player.setVelocityX(this.player.body.velocity.x * 0.5);
        });
    }

    emitDust() { this.dustParticles.emitParticleAt(this.player.x, this.player.y + 14); }
    emitStarParticles(x, y) { this.starParticles.emitParticleAt(x, y); }

    collectItem(player, item) {
        if (item.collected) return;
        item.collected = true;
        const saved = SaveSystem.addCollectible(this.levelIndex + 1, item.collectId);
        if (saved) {
            this.collected++;
            audioManager.playCollect();
            this.emitStarParticles(item.x, item.y);
            const txt = this.add.text(item.x, item.y - 20, '+1 ' + item.collectType.toUpperCase(), {
                fontSize: '14px', fontFamily: 'Courier New', color: '#FFE66D', fontStyle: 'bold'
            }).setOrigin(0.5);
            this.tweens.add({ targets: txt, y: item.y - 60, alpha: 0, duration: 1000, onComplete: () => txt.destroy() });
        }
        this.tweens.add({ targets: item, scale: 1.5, alpha: 0, duration: 300, onComplete: () => item.destroy() });
    }

    collectLife(player, life) {
        if (life.collected) return;
        life.collected = true;
        if (this.lives < this.maxLives) {
            this.lives++;
            audioManager.playCollect();
        }
        this.tweens.add({ targets: life, scale: 1.5, alpha: 0, duration: 300, onComplete: () => life.destroy() });
    }

    hitEnemy(player, enemy) {
        if (this.invincible || this.isGameOver) return;
        if (player.body.velocity.y > 0 && player.y < enemy.y - 10) {
            enemy.destroy();
            player.setVelocityY(-300);
            audioManager.playCollect();
            this.emitStarParticles(enemy.x, enemy.y);
            return;
        }
        this.lives--;
        audioManager.playHurt();
        if (this.lives <= 0) { this.playerDie(); return; }
        const dir = player.x < enemy.x ? -1 : 1;
        player.setVelocityX(300 * dir);
        player.setVelocityY(-300);
        this.invincible = true;
        player.setAlpha(0.5);
        this.time.delayedCall(2000, () => { this.invincible = false; player.setAlpha(1); });
        this.cameras.main.shake(200, 0.01);
    }

    activateCheckpoint(player, cp) {
        if (cp.activated) return;
        cp.activated = true;
        cp.setTexture('checkpoint_on');
        this.checkpointPos = { x: cp.x, y: cp.y - 40 };
        audioManager.playCheckpoint();
        this.tweens.add({ targets: this.cpText, alpha: 1, duration: 300, yoyo: true, hold: 1000 });
    }

    playerDie() {
        if (this.isGameOver) return;
        this.isGameOver = true;
        audioManager.playGameOver();
        this.cameras.main.shake(500, 0.02);
        this.player.setAlpha(0);
        this.time.delayedCall(1000, () => {
            this.scene.stop('UIScene');
            this.scene.start('GameOverScene', {
                level: this.levelIndex + 1,
                time: Math.floor((Date.now() - this.startTime) / 1000),
                score: this.calculateScore(),
                collected: this.collected,
                total: this.totalCollectibles
            });
        });
    }

    reachGoal(player, goal) {
        if (this.isGameOver) return;
        this.isGameOver = true;
        audioManager.playVictory();
        audioManager.stopBGM();
        const time = Math.floor((Date.now() - this.startTime) / 1000);
        const score = this.calculateScore();
        const rank = this.calculateRank(score, time);
        SaveSystem.unlockLevel(this.levelIndex + 2);
        SaveSystem.saveRanking(this.levelIndex + 1, time, score, rank);
        if (this.levelIndex + 1 >= 7) SaveSystem.addAchievement('complete_game');
        if (this.collected >= this.totalCollectibles) SaveSystem.addAchievement('collector_' + (this.levelIndex + 1));
        if (this.lives >= 3) SaveSystem.addAchievement('perfect_' + (this.levelIndex + 1));

        this.time.delayedCall(1500, () => {
            this.scene.stop('UIScene');
            this.scene.start('VictoryScene', {
                level: this.levelIndex + 1, nextLevel: this.levelIndex + 2,
                time: time, score: score, rank: rank,
                collected: this.collected, total: this.totalCollectibles
            });
        });
    }

    calculateScore() {
        const time = Math.floor((Date.now() - this.startTime) / 1000);
        return Math.max(0, 300 - time) * 10 + this.collected * 100 + this.lives * 200;
    }

    calculateRank(score, time) {
        if (score > 2000 && time < 120) return 'S';
        if (score > 1500) return 'A';
        if (score > 1000) return 'B';
        return 'C';
    }

    startDialog(npcData) {
        this.showingDialog = true;
        this.dialogIndex = 0;
        this.dialogNpcData = npcData;
        this.player.setVelocityX(0); this.player.setAccelerationX(0);
        this.dialogBg.setVisible(true);
        this.dialogText.setVisible(true);
        this.dialogName.setVisible(true);
        this.dialogContinue.setVisible(true);
        this.dialogName.setText(npcData.name);
        this.showDialogLine();
        this.input.keyboard.once('keydown-SPACE', () => this.advanceDialog());
        this.input.keyboard.once('keydown-E', () => this.advanceDialog());
        this.input.keyboard.once('keydown-ENTER', () => this.advanceDialog());
    }

    showDialogLine() {
        if (this.dialogIndex < this.dialogNpcData.dialog.length) {
            this.dialogText.setText(this.dialogNpcData.dialog[this.dialogIndex]);
        }
    }

    advanceDialog() {
        this.dialogIndex++;
        if (this.dialogIndex >= this.dialogNpcData.dialog.length) {
            this.dialogBg.setVisible(false);
            this.dialogText.setVisible(false);
            this.dialogName.setVisible(false);
            this.dialogContinue.setVisible(false);
            this.showingDialog = false;
        } else {
            this.showDialogLine();
            this.input.keyboard.once('keydown-SPACE', () => this.advanceDialog());
            this.input.keyboard.once('keydown-E', () => this.advanceDialog());
            this.input.keyboard.once('keydown-ENTER', () => this.advanceDialog());
        }
    }

    togglePause() {
        if (this.isGameOver) return;
        this.isPaused = !this.isPaused;
        if (this.isPaused) {
            this.scene.pause();
            this.scene.launch('PauseScene', { gameScene: this });
        }
    }
}

// ============================================================================
// SCENE: UI (HUD)
// ============================================================================
class UIScene extends Phaser.Scene {
    constructor() { super({ key: 'UIScene' }); }

    create(data) {
        this.gameScene = data.gameScene;
        const { width, height } = this.scale;

        // Hearts
        this.hearts = [];
        for (let i = 0; i < 3; i++) {
            const heart = this.add.image(40 + i * 35, 35, 'life').setScale(1.2);
            this.hearts.push(heart);
        }

        // Level name
        this.levelText = this.add.text(width/2, 30, this.gameScene.levelData.name, {
            fontSize: '20px', fontFamily: 'Courier New', color: '#FFE66D', fontStyle: 'bold'
        }).setOrigin(0.5);

        // Timer
        this.timerText = this.add.text(width - 150, 30, '00:00', {
            fontSize: '20px', fontFamily: 'Courier New', color: '#FFF'
        }).setOrigin(0.5);

        // Collectibles
        this.collectText = this.add.text(width - 50, 30, '0/' + this.gameScene.totalCollectibles, {
            fontSize: '18px', fontFamily: 'Courier New', color: '#4ECDC4'
        }).setOrigin(0.5);

        // Score
        this.scoreText = this.add.text(width/2, 60, 'SCORE: 0', {
            fontSize: '16px', fontFamily: 'Courier New', color: '#AAA'
        }).setOrigin(0.5);

        // Dash cooldown indicator
        this.dashIndicator = this.add.rectangle(width - 250, 30, 40, 10, 0x4ECDC4);
        this.dashIndicatorBg = this.add.rectangle(width - 250, 30, 40, 10, 0x333333);
        this.dashIndicatorBg.setDepth(-1);

        // Pause hint
        this.add.text(width - 80, height - 25, 'ESC: PAUSE', {
            fontSize: '12px', fontFamily: 'Courier New', color: '#666'
        }).setOrigin(0.5);
    }

    update() {
        if (!this.gameScene || this.gameScene.isGameOver) return;

        // Update hearts
        this.hearts.forEach((h, i) => {
            h.setAlpha(i < this.gameScene.lives ? 1 : 0.3);
        });

        // Update timer
        const elapsed = Math.floor((Date.now() - this.gameScene.startTime) / 1000);
        const mins = Math.floor(elapsed / 60).toString().padStart(2, '0');
        const secs = (elapsed % 60).toString().padStart(2, '0');
        this.timerText.setText(mins + ':' + secs);

        // Update collectibles
        this.collectText.setText(this.gameScene.collected + '/' + this.gameScene.totalCollectibles);

        // Update score
        this.scoreText.setText('SCORE: ' + this.gameScene.calculateScore());

        // Update dash indicator
        const dashPercent = Math.max(0, 1 - this.gameScene.dashCooldown / 800);
        this.dashIndicator.setScale(dashPercent, 1);
        this.dashIndicator.setFillStyle(dashPercent >= 1 ? 0x4ECDC4 : 0x666666);
    }
}

// ============================================================================
// SCENE: PAUSE
// ============================================================================
class PauseScene extends Phaser.Scene {
    constructor() { super({ key: 'PauseScene' }); }

    create(data) {
        this.gameScene = data.gameScene;
        const { width, height } = this.scale;

        this.add.rectangle(width/2, height/2, width, height, 0x000000, 0.7);
        this.add.image(width/2, height/2, 'panel');

        this.add.text(width/2, 150, 'PAUSADO', {
            fontSize: '36px', fontFamily: 'Courier New', color: '#4ECDC4', fontStyle: 'bold'
        }).setOrigin(0.5);

        const buttons = [
            { text: 'CONTINUAR', action: () => this.resume() },
            { text: 'REINICIAR FASE', action: () => this.restart() },
            { text: 'OPÇÕES', action: () => this.scene.launch('SettingsScene') },
            { text: 'MENU PRINCIPAL', action: () => this.goMenu() }
        ];

        buttons.forEach((btn, i) => {
            const y = 220 + i * 60;
            const bg = this.add.image(width/2, y, 'btn_green').setInteractive({ useHandCursor: true });
            const txt = this.add.text(width/2, y, btn.text, {
                fontSize: '20px', fontFamily: 'Courier New', color: '#FFF', fontStyle: 'bold'
            }).setOrigin(0.5);

            bg.on('pointerover', () => { bg.setScale(1.05); txt.setScale(1.05); });
            bg.on('pointerout', () => { bg.setScale(1); txt.setScale(1); });
            bg.on('pointerdown', () => { audioManager.playCollect(); btn.action(); });
        });

        this.input.keyboard.on('keydown-ESC', () => this.resume());
    }

    resume() {
        this.scene.stop();
        this.gameScene.isPaused = false;
        this.gameScene.scene.resume();
    }

    restart() {
        this.scene.stop();
        this.gameScene.scene.stop('UIScene');
        this.gameScene.scene.restart({ level: this.gameScene.levelIndex + 1 });
    }

    goMenu() {
        this.scene.stop();
        this.gameScene.scene.stop('UIScene');
        this.gameScene.scene.stop();
        this.scene.start('MainMenuScene');
    }
}

// ============================================================================
// SCENE: GAME OVER
// ============================================================================
class GameOverScene extends Phaser.Scene {
    constructor() { super({ key: 'GameOverScene' }); }

    create(data) {
        audioManager.stopBGM();
        const { width, height } = this.scale;

        this.add.rectangle(width/2, height/2, width, height, 0x000000, 0.85);

        this.add.text(width/2, 150, 'GAME OVER', {
            fontSize: '48px', fontFamily: 'Courier New', color: '#E74C3C', fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(width/2, 230, 'Fase: ' + data.level, {
            fontSize: '20px', fontFamily: 'Courier New', color: '#FFF'
        }).setOrigin(0.5);

        this.add.text(width/2, 270, 'Tempo: ' + this.formatTime(data.time), {
            fontSize: '20px', fontFamily: 'Courier New', color: '#FFF'
        }).setOrigin(0.5);

        this.add.text(width/2, 310, 'Colecionáveis: ' + data.collected + '/' + data.total, {
            fontSize: '20px', fontFamily: 'Courier New', color: '#FFE66D'
        }).setOrigin(0.5);

        this.add.text(width/2, 350, 'Score: ' + data.score, {
            fontSize: '20px', fontFamily: 'Courier New', color: '#4ECDC4'
        }).setOrigin(0.5);

        const buttons = [
            { text: 'TENTAR NOVAMENTE', action: () => this.scene.start('GameScene', { level: data.level }) },
            { text: 'MENU PRINCIPAL', action: () => this.scene.start('MainMenuScene') }
        ];

        buttons.forEach((btn, i) => {
            const y = 430 + i * 70;
            const bg = this.add.image(width/2, y, 'btn_green').setInteractive({ useHandCursor: true });
            const txt = this.add.text(width/2, y, btn.text, {
                fontSize: '20px', fontFamily: 'Courier New', color: '#FFF', fontStyle: 'bold'
            }).setOrigin(0.5);

            bg.on('pointerover', () => { bg.setScale(1.05); txt.setScale(1.05); });
            bg.on('pointerout', () => { bg.setScale(1); txt.setScale(1); });
            bg.on('pointerdown', () => { audioManager.playCollect(); btn.action(); });
        });
    }

    formatTime(seconds) {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return m + ':' + s;
    }
}

// ============================================================================
// SCENE: VICTORY
// ============================================================================
class VictoryScene extends Phaser.Scene {
    constructor() { super({ key: 'VictoryScene' }); }

    create(data) {
        const { width, height } = this.scale;

        this.add.rectangle(width/2, height/2, width, height, 0x000000, 0.85);

        // Partículas de celebração
        const particles = this.add.particles(width/2, height/2, 'particle_star', {
            speed: { min: 100, max: 300 },
            angle: { min: 0, max: 360 },
            scale: { start: 1, end: 0 },
            lifespan: 1500,
            quantity: 3,
            frequency: 100,
            tint: [0xFFE66D, 0x4ECDC4, 0xFF6B9D, 0x2E8B57]
        });

        this.add.text(width/2, 120, 'FASE COMPLETA!', {
            fontSize: '42px', fontFamily: 'Courier New', color: '#4ECDC4', fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(width/2, 180, 'Rank: ' + data.rank, {
            fontSize: '64px', fontFamily: 'Courier New', color: data.rank === 'S' ? '#FFE66D' : data.rank === 'A' ? '#4ECDC4' : '#FFF',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        this.add.text(width/2, 250, 'Score: ' + data.score, {
            fontSize: '24px', fontFamily: 'Courier New', color: '#FFF'
        }).setOrigin(0.5);

        this.add.text(width/2, 290, 'Tempo: ' + this.formatTime(data.time), {
            fontSize: '20px', fontFamily: 'Courier New', color: '#AAA'
        }).setOrigin(0.5);

        this.add.text(width/2, 330, 'Colecionáveis: ' + data.collected + '/' + data.total, {
            fontSize: '20px', fontFamily: 'Courier New', color: '#FFE66D'
        }).setOrigin(0.5);

        const isFinal = data.level >= 7;

        if (!isFinal) {
            const nextBtn = this.add.image(width/2, 420, 'btn_green').setInteractive({ useHandCursor: true });
            this.add.text(width/2, 420, 'PRÓXIMA FASE', {
                fontSize: '22px', fontFamily: 'Courier New', color: '#FFF', fontStyle: 'bold'
            }).setOrigin(0.5);
            nextBtn.on('pointerover', () => nextBtn.setScale(1.05));
            nextBtn.on('pointerout', () => nextBtn.setScale(1));
            nextBtn.on('pointerdown', () => {
                audioManager.playCollect();
                this.scene.start('GameScene', { level: data.nextLevel });
            });
        } else {
            this.add.text(width/2, 400, '🎉 PARABÉNS! 🎉', {
                fontSize: '28px', fontFamily: 'Courier New', color: '#FFE66D', fontStyle: 'bold'
            }).setOrigin(0.5);
            this.add.text(width/2, 450, 'Você chegou ao festival!', {
                fontSize: '18px', fontFamily: 'Courier New', color: '#FFF', align: 'center'
            }).setOrigin(0.5);
            this.add.text(width/2, 480, 'A música, a arte e a liberdade
te esperam no palco principal.', {
                fontSize: '16px', fontFamily: 'Courier New', color: '#AAA', align: 'center'
            }).setOrigin(0.5);
        }

        const menuBtn = this.add.image(width/2, isFinal ? 540 : 500, 'btn_green').setInteractive({ useHandCursor: true });
        this.add.text(width/2, isFinal ? 540 : 500, 'MENU PRINCIPAL', {
            fontSize: '20px', fontFamily: 'Courier New', color: '#FFF', fontStyle: 'bold'
        }).setOrigin(0.5);
        menuBtn.on('pointerover', () => menuBtn.setScale(1.05));
        menuBtn.on('pointerout', () => menuBtn.setScale(1));
        menuBtn.on('pointerdown', () => {
            audioManager.playCollect();
            this.scene.start('MainMenuScene');
        });
    }

    formatTime(seconds) {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return m + ':' + s;
    }
}

// ============================================================================
// CONFIGURAÇÃO DO JOGO PHASER
// ============================================================================
const config = {
    type: Phaser.AUTO,
    width: 1280,
    height: 720,
    parent: 'game-container',
    backgroundColor: '#1a1a2e',
    pixelArt: true,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 1200 },
            debug: false,
            fps: 60,
            fixedStep: true
        }
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        min: { width: 320, height: 180 },
        max: { width: 1920, height: 1080 }
    },
    scene: [
        BootScene,
        PreloadScene,
        MainMenuScene,
        LevelSelectScene,
        SettingsScene,
        RankingScene,
        GameScene,
        UIScene,
        PauseScene,
        GameOverScene,
        VictoryScene
    ],
    input: {
        activePointers: 3,
        touch: { capture: true }
    }
};

const game = new Phaser.Game(config);

// Resume audio context on first interaction
document.addEventListener('click', () => audioManager.resume(), { once: true });
document.addEventListener('touchstart', () => audioManager.resume(), { once: true });