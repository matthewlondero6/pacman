// Current maze state (mutable copy of MAZE_DATA)
let maze = [];

function resetMaze() {
  maze = MAZE_DATA.map(row => [...row]);
}

function drawMaze(ctx) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const tile = maze[row][col];
      const x = col * TILE_SIZE;
      const y = row * TILE_SIZE;

      if (tile === TILE.WALL) {
        ctx.fillStyle = COLORS.wall;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        // Draw inner darker rect for depth
        ctx.fillStyle = '#0000AA';
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
      } else if (tile === TILE.DOT) {
        ctx.fillStyle = COLORS.dot;
        ctx.beginPath();
        ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (tile === TILE.POWER) {
        ctx.fillStyle = COLORS.powerPellet;
        ctx.beginPath();
        ctx.arc(x + TILE_SIZE / 2, y + TILE_SIZE / 2, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function isWall(col, row) {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return true;
  return maze[row][col] === TILE.WALL;
}

function getTile(col, row) {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return TILE.WALL;
  return maze[row][col];
}

function setTile(col, row, value) {
  if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
    maze[row][col] = value;
  }
}

function countDots() {
  let count = 0;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (maze[row][col] === TILE.DOT || maze[row][col] === TILE.POWER) count++;
    }
  }
  return count;
}
