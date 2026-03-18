// Canvas setup
const canvas = document.getElementById('gameCanvas');
canvas.width = 800;
canvas.height = 500;

const ctx = canvas.getContext('2d');

// =====================
// Clase Ball
// =====================
class Ball {
  constructor(x, y, radius, speedX, speedY, color) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.speedX = speedX;
    this.speedY = speedY;
    this.color = color;
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.closePath();
  }

  move() {
    this.x += this.speedX;
    this.y += this.speedY;

    // Rebote arriba/abajo
    if (this.y - this.radius <= 0 || this.y + this.radius >= canvas.height) {
      this.speedY = -this.speedY;
    }
  }

  reset() {
    this.x = canvas.width / 2;
    this.y = canvas.height / 2;
    this.speedX = -this.speedX;
  }
}

// =====================
// Clase Paddle
// =====================
class Paddle {
  constructor(x, y, width, height, color, isPlayerControlled = false) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
    this.isPlayerControlled = isPlayerControlled;
    this.speed = 6;
  }

  draw() {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }

  move(direction) {
    if (direction === 'up' && this.y > 0) {
      this.y -= this.speed;
    } else if (direction === 'down' && this.y + this.height < canvas.height) {
      this.y += this.speed;
    }
  }

  autoMove(ball) {
    if (ball.y < this.y + this.height / 2) {
      this.y -= this.speed;
    } else if (ball.y > this.y + this.height / 2) {
      this.y += this.speed;
    }
  }
}

// =====================
// Clase Game
// =====================
class Game {
  constructor() {

    // 🔥 5 pelotas diferentes
    this.balls = [
      new Ball(400, 250, 10, 4, 4, "white"),
      new Ball(400, 250, 8, 3, 5, "red"),
      new Ball(400, 250, 12, -4, 3, "yellow"),
      new Ball(400, 250, 6, 5, -4, "cyan"),
      new Ball(400, 250, 14, -3, -3, "lime")
    ];

    // 🔥 Paleta jugador (DOBLE ALTURA)
    this.paddle1 = new Paddle(0, canvas.height / 2 - 100, 10, 200, "blue", true);

    // CPU normal
    this.paddle2 = new Paddle(canvas.width - 10, canvas.height / 2 - 50, 10, 100, "red");

    this.keys = {};
  }

  draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.balls.forEach(ball => ball.draw());

    this.paddle1.draw();
    this.paddle2.draw();
  }

  update() {

    // Movimiento jugador
    if (this.keys['ArrowUp']) this.paddle1.move('up');
    if (this.keys['ArrowDown']) this.paddle1.move('down');

    // IA sigue la PRIMERA pelota (puedes cambiarlo si quieres)
    this.paddle2.autoMove(this.balls[0]);

    // 🔥 Lógica para TODAS las pelotas
    this.balls.forEach(ball => {
      ball.move();

      // Colisión jugador
      if (
        ball.x - ball.radius <= this.paddle1.x + this.paddle1.width &&
        ball.y >= this.paddle1.y &&
        ball.y <= this.paddle1.y + this.paddle1.height
      ) {
        ball.speedX = -ball.speedX;
      }

      // Colisión CPU
      if (
        ball.x + ball.radius >= this.paddle2.x &&
        ball.y >= this.paddle2.y &&
        ball.y <= this.paddle2.y + this.paddle2.height
      ) {
        ball.speedX = -ball.speedX;
      }

      // Punto (reset individual)
      if (ball.x - ball.radius <= 0 || ball.x + ball.radius >= canvas.width) {
        ball.reset();
      }
    });
  }

  handleInput() {
    window.addEventListener('keydown', (event) => {
      this.keys[event.key] = true;
    });

    window.addEventListener('keyup', (event) => {
      this.keys[event.key] = false;
    });
  }

  run() {
    this.handleInput();

    const gameLoop = () => {
      this.update();
      this.draw();
      requestAnimationFrame(gameLoop);
    };

    gameLoop();
  }
}

// Ejecutar juego
const game = new Game();
game.run();