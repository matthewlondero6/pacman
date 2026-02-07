function createGhost(col, row, color, ai) {
  return {
    x: col * TILE_SIZE,
    y: row * TILE_SIZE,
    col: col,
    row: row,
    startCol: col,
    startRow: row,
    color: color,
    ai: ai, // 'chase' or 'random'
    direction: DIRECTION.UP,
    speed: GHOST_SPEED,
  };
}

const ghosts = [];

function resetGhosts() {
  ghosts.length = 0;
  ghosts.push(createGhost(13, 14, COLORS.ghost1, 'chase'));
  ghosts.push(createGhost(15, 14, COLORS.ghost2, 'random'));
}

function getValidDirections(col, row, currentDir) {
  const dirs = [DIRECTION.UP, DIRECTION.DOWN, DIRECTION.LEFT, DIRECTION.RIGHT];
  const valid = [];
  // Reverse of current direction
  const reverse = currentDir ? { x: -currentDir.x, y: -currentDir.y } : null;

  for (const dir of dirs) {
    if (reverse && dir.x === reverse.x && dir.y === reverse.y) continue; // no reversing
    if (!isWall(col + dir.x, row + dir.y)) {
      valid.push(dir);
    }
  }
  return valid.length > 0 ? valid : dirs.filter(d => !isWall(col + d.x, row + d.y));
}

function distSq(x1, y1, x2, y2) {
  return (x1 - x2) * (x1 - x2) + (y1 - y2) * (y1 - y2);
}

function updateGhost(ghost) {
  const offsetX = ghost.x % TILE_SIZE;
  const offsetY = ghost.y % TILE_SIZE;
  const alignedX = offsetX < ghost.speed || TILE_SIZE - offsetX < ghost.speed;
  const alignedY = offsetY < ghost.speed || TILE_SIZE - offsetY < ghost.speed;

  if (alignedX && alignedY) {
    ghost.col = Math.round(ghost.x / TILE_SIZE);
    ghost.row = Math.round(ghost.y / TILE_SIZE);
    ghost.x = ghost.col * TILE_SIZE;
    ghost.y = ghost.row * TILE_SIZE;

    const validDirs = getValidDirections(ghost.col, ghost.row, ghost.direction);

    const frightened = typeof powerTimer !== 'undefined' && powerTimer > 0;

    if (validDirs.length > 0) {
      if (frightened) {
        // Run away: pick direction furthest from Pacman
        let best = validDirs[0];
        let bestDist = -1;
        for (const dir of validDirs) {
          const d = distSq(ghost.col + dir.x, ghost.row + dir.y, pacman.col, pacman.row);
          if (d > bestDist) { bestDist = d; best = dir; }
        }
        ghost.direction = best;
      } else if (ghost.ai === 'chase') {
        // Pick direction closest to Pacman
        let best = validDirs[0];
        let bestDist = Infinity;
        for (const dir of validDirs) {
          const d = distSq(ghost.col + dir.x, ghost.row + dir.y, pacman.col, pacman.row);
          if (d < bestDist) { bestDist = d; best = dir; }
        }
        ghost.direction = best;
      } else {
        // Random
        ghost.direction = validDirs[Math.floor(Math.random() * validDirs.length)];
      }
    }
  }

  if (ghost.direction) {
    ghost.x += ghost.direction.x * ghost.speed;
    ghost.y += ghost.direction.y * ghost.speed;
  }
}

function drawGhost(ctx, ghost) {
  const x = ghost.x;
  const y = ghost.y;
  const s = TILE_SIZE;

  const frightened = typeof powerTimer !== 'undefined' && powerTimer > 0;
  // Flash white when power is about to expire
  const flashing = frightened && powerTimer < 120 && Math.floor(powerTimer / 15) % 2 === 0;
  ctx.fillStyle = frightened ? (flashing ? '#FFFFFF' : '#2121DE') : ghost.color;
  // Body
  ctx.beginPath();
  ctx.arc(x + s / 2, y + s / 2, s / 2, Math.PI, 0, false);
  ctx.lineTo(x + s, y + s);
  // Wavy bottom
  ctx.lineTo(x + s * 0.8, y + s - 3);
  ctx.lineTo(x + s * 0.6, y + s);
  ctx.lineTo(x + s * 0.4, y + s - 3);
  ctx.lineTo(x + s * 0.2, y + s);
  ctx.lineTo(x, y + s);
  ctx.closePath();
  ctx.fill();

  // Eyes
  ctx.fillStyle = COLORS.ghostEyes;
  ctx.beginPath();
  ctx.arc(x + s * 0.35, y + s * 0.4, 3, 0, Math.PI * 2);
  ctx.arc(x + s * 0.65, y + s * 0.4, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.ghostPupil;
  ctx.beginPath();
  ctx.arc(x + s * 0.35, y + s * 0.45, 1.5, 0, Math.PI * 2);
  ctx.arc(x + s * 0.65, y + s * 0.45, 1.5, 0, Math.PI * 2);
  ctx.fill();
}

function checkGhostCollision() {
  for (const ghost of ghosts) {
    const dx = Math.abs(pacman.x - ghost.x);
    const dy = Math.abs(pacman.y - ghost.y);
    if (dx < TILE_SIZE * 0.8 && dy < TILE_SIZE * 0.8) {
      return true;
    }
  }
  return false;
}
