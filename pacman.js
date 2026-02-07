const pacman = {
  x: 0, y: 0,       // pixel position
  col: 13, row: 21,  // starting tile
  direction: DIRECTION.NONE,
  nextDirection: DIRECTION.NONE,
  mouthAngle: 0,
  mouthOpen: true,
  speed: PACMAN_SPEED,
  moving: false,
};

function resetPacman() {
  pacman.col = 13;
  pacman.row = 21;
  pacman.x = pacman.col * TILE_SIZE;
  pacman.y = pacman.row * TILE_SIZE;
  pacman.direction = DIRECTION.NONE;
  pacman.nextDirection = DIRECTION.NONE;
  pacman.mouthAngle = 0;
  pacman.mouthOpen = true;
  pacman.moving = false;
}

function canMove(col, row, dir) {
  if (!dir) return false;
  return !isWall(col + dir.x, row + dir.y);
}

function updatePacman() {
  // Check if aligned to grid
  const alignedX = pacman.x % TILE_SIZE === 0;
  const alignedY = pacman.y % TILE_SIZE === 0;

  if (alignedX && alignedY) {
    pacman.col = pacman.x / TILE_SIZE;
    pacman.row = pacman.y / TILE_SIZE;

    // Try next direction first
    if (pacman.nextDirection && canMove(pacman.col, pacman.row, pacman.nextDirection)) {
      pacman.direction = pacman.nextDirection;
      pacman.nextDirection = DIRECTION.NONE;
    }

    // Check if current direction is blocked
    if (!canMove(pacman.col, pacman.row, pacman.direction)) {
      pacman.direction = DIRECTION.NONE;
      pacman.moving = false;
      return;
    }

    // Eat dots
    const tile = getTile(pacman.col, pacman.row);
    if (tile === TILE.DOT) {
      setTile(pacman.col, pacman.row, TILE.EMPTY);
      score += DOT_SCORE;
      dotsRemaining--;
    } else if (tile === TILE.POWER) {
      setTile(pacman.col, pacman.row, TILE.EMPTY);
      score += POWER_SCORE;
      dotsRemaining--;
      powerTimer = POWER_DURATION;
    }
  }

  // Move
  if (pacman.direction) {
    pacman.x += pacman.direction.x * pacman.speed;
    pacman.y += pacman.direction.y * pacman.speed;
    pacman.moving = true;
  }

  // Animate mouth
  if (pacman.moving) {
    if (pacman.mouthOpen) {
      pacman.mouthAngle += 0.08;
      if (pacman.mouthAngle >= 0.4) pacman.mouthOpen = false;
    } else {
      pacman.mouthAngle -= 0.08;
      if (pacman.mouthAngle <= 0) pacman.mouthOpen = true;
    }
  }
}

function drawPacman(ctx) {
  const cx = pacman.x + TILE_SIZE / 2;
  const cy = pacman.y + TILE_SIZE / 2;
  const radius = TILE_SIZE / 2 - 1;

  let startAngle = pacman.mouthAngle;
  let endAngle = Math.PI * 2 - pacman.mouthAngle;

  // Rotate based on direction
  let rotation = 0;
  if (pacman.direction === DIRECTION.DOWN) rotation = Math.PI / 2;
  else if (pacman.direction === DIRECTION.LEFT) rotation = Math.PI;
  else if (pacman.direction === DIRECTION.UP) rotation = -Math.PI / 2;

  ctx.fillStyle = COLORS.pacman;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, startAngle + rotation, endAngle + rotation);
  ctx.lineTo(cx, cy);
  ctx.fill();
}
