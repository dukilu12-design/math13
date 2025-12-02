class EquationGenerator {
    constructor() {
        this.minRoot = -9;
        this.maxRoot = 9;
    }

    // Generate random integer between min and max (inclusive)
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    generate() {
        // Pick two integer roots
        let r1 = this.randomInt(this.minRoot, this.maxRoot);
        let r2 = this.randomInt(this.minRoot, this.maxRoot);

        // Ensure a != 0 (though here a=1 always for simplicity, we could expand later)
        // Equation: (x - r1)(x - r2) = x^2 - (r1 + r2)x + (r1 * r2) = 0
        // a = 1
        // b = -(r1 + r2)
        // c = r1 * r2
        
        const a = 1;
        const b = -(r1 + r2);
        const c = r1 * r2;

        return {
            a, b, c,
            roots: [r1, r2].sort((x, y) => x - y)
        };
    }

    formatEquation(eq) {
        let text = 'x²';
        
        // Handle b
        if (eq.b > 0) text += ` + ${eq.b}x`;
        else if (eq.b < 0) text += ` - ${Math.abs(eq.b)}x`;
        // if b is 0, don't show x term

        // Handle c
        if (eq.c > 0) text += ` + ${eq.c}`;
        else if (eq.c < 0) text += ` - ${Math.abs(eq.c)}`;
        
        text += ' = 0';
        return text;
    }
}

class Game {
    constructor() {
        this.lives = 3;
        this.score = 0;
        this.generator = new EquationGenerator();
        this.currentEquation = null;
        
        // DOM Elements
        this.livesContainer = document.getElementById('lives-container');
        this.scoreEl = document.getElementById('score');
        this.equationEl = document.getElementById('equation-display');
        this.inputX1 = document.getElementById('input-x1');
        this.inputX2 = document.getElementById('input-x2');
        this.attackBtn = document.getElementById('attack-btn');
        this.enemyEl = document.getElementById('enemy');
        this.playerEl = document.getElementById('player');
        this.messageEl = document.getElementById('game-message');
        this.modal = document.getElementById('game-over-modal');
        this.finalScoreEl = document.getElementById('final-score');
        this.restartBtn = document.getElementById('restart-btn');

        this.init();
    }

    init() {
        this.attackBtn.addEventListener('click', () => this.checkAnswer());
        this.restartBtn.addEventListener('click', () => this.restart());
        
        // Allow Enter key to submit
        [this.inputX1, this.inputX2].forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.checkAnswer();
            });
        });

        this.startNewRound();
    }

    restart() {
        this.lives = 3;
        this.score = 0;
        this.updateLives();
        this.updateScore();
        this.modal.classList.add('hidden');
        this.startNewRound();
        this.messageEl.textContent = "새로운 전투가 시작되었다!";
    }

    startNewRound() {
        this.currentEquation = this.generator.generate();
        this.equationEl.textContent = this.generator.formatEquation(this.currentEquation);
        this.inputX1.value = '';
        this.inputX2.value = '';
        this.inputX1.focus();
        
        // Reset enemy appearance
        this.enemyEl.querySelector('.avatar').textContent = this.getRandomMonster();
        this.enemyEl.classList.remove('shake');
    }

    getRandomMonster() {
        const monsters = ['👾', '👹', '💀', '👻', '👽', '🤖', '🐲'];
        return monsters[Math.floor(Math.random() * monsters.length)];
    }

    checkAnswer() {
        const val1 = parseInt(this.inputX1.value);
        const val2 = parseInt(this.inputX2.value);

        if (isNaN(val1) || isNaN(val2)) {
            this.showMessage("숫자를 모두 입력하세요!", "warning");
            return;
        }

        const userRoots = [val1, val2].sort((a, b) => a - b);
        const correctRoots = this.currentEquation.roots;

        if (userRoots[0] === correctRoots[0] && userRoots[1] === correctRoots[1]) {
            this.handleSuccess();
        } else {
            this.handleFail();
        }
    }

    handleSuccess() {
        this.score += 100;
        this.updateScore();
        this.showMessage("정답! 적에게 데미지를 입혔습니다!", "success");
        
        // Attack animation
        this.playerEl.classList.add('attack-anim');
        setTimeout(() => this.playerEl.classList.remove('attack-anim'), 300);

        // Enemy hit animation
        this.enemyEl.classList.add('shake');
        this.showFloatingText(this.enemyEl, "-100 HP");
        
        setTimeout(() => {
            this.enemyEl.classList.remove('shake');
            this.startNewRound();
        }, 800);
    }

    handleFail() {
        this.lives--;
        this.updateLives();
        this.showMessage("오답! 공격받았습니다!", "error");

        // Enemy attack animation
        this.enemyEl.classList.add('attack-anim');
        setTimeout(() => this.enemyEl.classList.remove('attack-anim'), 300);

        // Player hit animation
        this.playerEl.classList.add('shake');
        this.showFloatingText(this.playerEl, "-1 ❤️");

        setTimeout(() => {
            this.playerEl.classList.remove('shake');
            if (this.lives <= 0) {
                this.gameOver();
            }
        }, 800);
    }

    updateLives() {
        let hearts = '';
        for (let i = 0; i < this.lives; i++) hearts += '<span class="heart">❤️</span>';
        this.livesContainer.innerHTML = hearts;
    }

    updateScore() {
        this.scoreEl.textContent = this.score;
    }

    showMessage(text, type) {
        this.messageEl.textContent = text;
        this.messageEl.style.color = type === 'error' ? '#f72585' : (type === 'success' ? '#4cc9f0' : '#aaa');
    }

    showFloatingText(target, text) {
        const floatEl = document.createElement('div');
        floatEl.className = 'damage-text';
        floatEl.textContent = text;
        target.appendChild(floatEl);
        setTimeout(() => floatEl.remove(), 1000);
    }

    gameOver() {
        this.finalScoreEl.textContent = this.score;
        this.modal.classList.remove('hidden');
    }
}

// Start the game
window.addEventListener('DOMContentLoaded', () => {
    new Game();
});
