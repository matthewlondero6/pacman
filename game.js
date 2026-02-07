const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

let score = 0;
let lives = STARTING_LIVES;
let dotsRemaining = 0;
let gameState = 'ready'; // ready, playing, dead, gameover, win
let stateTimer = 0;
let powerTimer = 0;

const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');

function initGame() {
  score = 0;
  lives = STARTING_LIVES;
  gameState = 'ready';
  stateTimer = 120; // ~2 seconds at 60fps
  powerTimer = 0;
  resetMaze();
  dotsRemaining = countDots();
  resetPacman();
  resetGhosts();
}

function resetAfterDeath() {
  gameState = 'ready';
  stateTimer = 90;
  resetPacman();
  resetGhosts();
}

// Input
document.addEventListener('keydown', (e) => {
  switch (e.key) {
    case 'ArrowUp':    pacman.nextDirection = DIRECTION.UP; e.preventDefault(); break;
    case 'ArrowDown':  pacman.nextDirection = DIRECTION.DOWN; e.preventDefault(); break;
    case 'ArrowLeft':  pacman.nextDirection = DIRECTION.LEFT; e.preventDefault(); break;
    case 'ArrowRight': pacman.nextDirection = DIRECTION.RIGHT; e.preventDefault(); break;
    case 'Enter':
      if (gameState === 'gameover' || gameState === 'win') {
        initGame();
      }
      break;
  }
});

function update() {
  if (gameState === 'ready') {
    stateTimer--;
    if (stateTimer <= 0) gameState = 'playing';
    return;
  }

  if (gameState === 'dead') {
    stateTimer--;
    if (stateTimer <= 0) resetAfterDeath();
    return;
  }

  if (gameState !== 'playing') return;

  updatePacman();
  if (powerTimer > 0) powerTimer--;
  for (const ghost of ghosts) updateGhost(ghost);

  // Check collision
  for (const ghost of ghosts) {
    if (ghost.eaten) continue;
    const dx = Math.abs(pacman.x - ghost.x);
    const dy = Math.abs(pacman.y - ghost.y);
    if (dx < TILE_SIZE * 0.8 && dy < TILE_SIZE * 0.8) {
      if (powerTimer > 0) {
        // Eat the ghost
        score += GHOST_EAT_SCORE;
        ghost.eaten = true;
        ghost.x = ghost.startCol * TILE_SIZE;
        ghost.y = ghost.startRow * TILE_SIZE;
        ghost.col = ghost.startCol;
        ghost.row = ghost.startRow;
        ghost.eaten = false;
      } else {
        lives--;
        if (lives <= 0) {
          gameState = 'gameover';
        } else {
          gameState = 'dead';
          stateTimer = 60;
        }
        break;
      }
    }
  }

  // Win check
  if (dotsRemaining <= 0) {
    gameState = 'win';
  }
}

function draw() {
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  drawMaze(ctx);

  if (gameState !== 'dead' && gameState !== 'gameover') {
    drawPacman(ctx);
  }

  for (const ghost of ghosts) drawGhost(ctx, ghost);

  // UI
  scoreEl.textContent = 'Score: ' + score;
  livesEl.textContent = 'Lives: ' + '❤'.repeat(Math.max(0, lives));

  // Overlays
  ctx.fillStyle = COLORS.text;
  ctx.textAlign = 'center';

  if (gameState === 'ready') {
    ctx.font = '20px monospace';
    ctx.fillStyle = '#FFFF00';
    ctx.fillText('READY!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 40);
  } else if (gameState === 'gameover') {
    ctx.font = '30px monospace';
    ctx.fillStyle = '#FF0000';
    ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    ctx.font = '14px monospace';
    ctx.fillStyle = COLORS.text;
    ctx.fillText('Press Enter to restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);
  } else if (gameState === 'win') {
    ctx.font = '30px monospace';
    ctx.fillStyle = '#00FF00';
    ctx.fillText('YOU WIN!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    ctx.font = '14px monospace';
    ctx.fillStyle = COLORS.text;
    ctx.fillText('Press Enter to restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

initGame();
gameLoop();
