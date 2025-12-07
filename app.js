const game = {
  rows: 6,
  cols: 10,
  board: [],
  icons: [
    "🐱",
    "🐶",
    "🦊",
    "🐼",
    "🐵",
    "🐸",
    "🐤",
    "🦄",
    "🐙",
    "🐝",
    "🦋",
    "🐟",
    "🌸",
    "🍀",
    "🍉",
    "🍇",
    "🍒",
    "🍍",
    "🍓",
    "🥝",
    "🥑",
    "🌽",
    "🥕",
    "🍆",
    "🥨",
    "🍩",
    "🍪",
    "🍭",
    "☕",
    "🍔",
    "🍕",
    "🍣",
    "🥟",
    "🥠",
    "🌮",
    "🍙",
    "🧁",
    "🍤",
    "🧋",
    "🥛",
  ],
  firstPick: null,
  moves: 0,
  matches: 0,
  timerId: null,
  startTime: null,
  locked: false,
};

const boardEl = document.getElementById("board");
const moveEl = document.getElementById("move-count");
const matchEl = document.getElementById("match-count");
const remainEl = document.getElementById("remain-count");
const timeEl = document.getElementById("time-elapsed");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");
const overlay = document.getElementById("overlay");
const finalTime = document.getElementById("final-time");
const finalSteps = document.getElementById("final-steps");
const playAgain = document.getElementById("play-again");
const keepBoard = document.getElementById("keep-board");
const rowsInput = document.getElementById("rows-input");
const colsInput = document.getElementById("cols-input");

startBtn.addEventListener("click", startGame);
resetBtn.addEventListener("click", resetBoard);
playAgain.addEventListener("click", () => {
  overlay.classList.add("hidden");
  startGame();
});
keepBoard.addEventListener("click", () => overlay.classList.add("hidden"));

function startGame() {
  const normalized = normalizeGrid(
    parseInt(rowsInput.value, 10) || 6,
    parseInt(colsInput.value, 10) || 10
  );
  game.rows = normalized.rows;
  game.cols = normalized.cols;
  rowsInput.value = game.rows;
  colsInput.value = game.cols;
  game.moves = 0;
  game.matches = 0;
  game.firstPick = null;
  game.locked = false;
  overlay.classList.add("hidden");

  const pairCount = (game.rows * game.cols) / 2;
  const iconPool = buildIconPool(pairCount);
  const tiles = shuffle([...iconPool, ...iconPool]);
  game.board = [];

  for (let r = 0; r < game.rows; r++) {
    const row = [];
    for (let c = 0; c < game.cols; c++) {
      row.push({ icon: tiles[r * game.cols + c], cleared: false });
    }
    game.board.push(row);
  }

  renderBoard();
  updateStats();
  restartTimer();
}

function resetBoard() {
  game.moves = 0;
  game.matches = 0;
  game.firstPick = null;
  game.locked = false;
  game.board.forEach((row) => row.forEach((cell) => (cell.cleared = false)));
  shuffleBoardIcons();
  renderBoard();
  updateStats();
  restartTimer();
}

function shuffleBoardIcons() {
  const icons = [];
  game.board.forEach((row) => {
    row.forEach((cell) => {
      icons.push(cell.icon);
    });
  });
  shuffle(icons);
  let idx = 0;
  for (let r = 0; r < game.rows; r++) {
    for (let c = 0; c < game.cols; c++) {
      game.board[r][c].icon = icons[idx++];
      game.board[r][c].cleared = false;
    }
  }
}

function renderBoard() {
  boardEl.innerHTML = "";
  boardEl.style.gridTemplateColumns = `repeat(${game.cols}, minmax(52px, 1fr))`;
  boardEl.setAttribute("aria-busy", game.locked ? "true" : "false");

  game.board.forEach((row, r) => {
    row.forEach((cell, c) => {
      const tile = document.createElement("button");
      tile.className = "tile";
      tile.role = "gridcell";
      tile.dataset.row = r;
      tile.dataset.col = c;
      tile.disabled = cell.cleared;
      if (cell.cleared) tile.classList.add("cleared");
      if (game.firstPick && game.firstPick.row === r && game.firstPick.col === c) {
        tile.classList.add("selected");
      }
      const content = document.createElement("span");
      content.textContent = cell.cleared ? "" : cell.icon;
      tile.appendChild(content);
      tile.addEventListener("click", onTileClick);
      boardEl.appendChild(tile);
    });
  });

  remainEl.textContent = (game.rows * game.cols) / 2 - game.matches;
}

function onTileClick(event) {
  if (game.locked) return;
  const target = event.currentTarget;
  const row = parseInt(target.dataset.row, 10);
  const col = parseInt(target.dataset.col, 10);
  const cell = game.board[row][col];
  if (cell.cleared) return;

  if (!game.firstPick) {
    game.firstPick = { row, col };
    renderBoard();
    return;
  }

  const secondPick = { row, col };
  if (secondPick.row === game.firstPick.row && secondPick.col === game.firstPick.col) {
    return;
  }

  game.moves += 1;
  const firstCell = game.board[game.firstPick.row][game.firstPick.col];
  const secondCell = cell;
  const isSameIcon = firstCell.icon === secondCell.icon;

  if (isSameIcon && canConnect(game.firstPick, secondPick)) {
    clearTiles(game.firstPick, secondPick);
  } else {
    game.locked = true;
    boardEl.setAttribute("aria-busy", "true");
    setTimeout(() => {
      game.firstPick = null;
      game.locked = false;
      boardEl.setAttribute("aria-busy", "false");
      renderBoard();
    }, 450);
  }

  updateStats();
}

function clearTiles(p1, p2) {
  const cell1 = game.board[p1.row][p1.col];
  const cell2 = game.board[p2.row][p2.col];
  cell1.cleared = true;
  cell2.cleared = true;
  game.matches += 1;
  game.firstPick = null;
  renderBoard();
  updateStats();

  if (game.matches === (game.rows * game.cols) / 2) {
    stopTimer();
    finalTime.textContent = `耗时 ${timeEl.textContent}`;
    finalSteps.textContent = `总步数：${game.moves}`;
    overlay.classList.remove("hidden");
  }
}

function updateStats() {
  moveEl.textContent = game.moves;
  matchEl.textContent = game.matches;
  remainEl.textContent = (game.rows * game.cols) / 2 - game.matches;
}

function restartTimer() {
  stopTimer();
  game.startTime = Date.now();
  timeEl.textContent = "0:00";
  game.timerId = setInterval(() => {
    const elapsed = Math.floor((Date.now() - game.startTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = `${elapsed % 60}`.padStart(2, "0");
    timeEl.textContent = `${minutes}:${seconds}`;
  }, 1000);
}

function stopTimer() {
  if (game.timerId) {
    clearInterval(game.timerId);
    game.timerId = null;
  }
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function normalizeGrid(rows, cols) {
  const nextRows = clamp(rows, 4, 10);
  let nextCols = clamp(cols, 6, 12);
  if ((nextRows * nextCols) % 2 !== 0) {
    if (nextCols < 12) {
      nextCols += 1;
    } else if (nextCols > 6) {
      nextCols -= 1;
    } else if (nextRows < 10) {
      return normalizeGrid(nextRows + 1, nextCols);
    } else {
      return normalizeGrid(nextRows - 1, nextCols);
    }
  }
  return { rows: nextRows, cols: nextCols };
}

function buildIconPool(pairCount) {
  const pool = [];
  while (pool.length < pairCount) {
    pool.push(...game.icons);
  }
  return pool.slice(0, pairCount);
}

function canConnect(a, b) {
  if (a.row === b.row && a.col === b.col) return false;
  const occupancy = game.board.map((row) => row.map((cell) => (cell.cleared ? 0 : 1)));
  occupancy[a.row][a.col] = 0;
  occupancy[b.row][b.col] = 0;

  const rows = game.rows;
  const cols = game.cols;
  const padded = Array.from({ length: rows + 2 }, (_, r) =>
    Array.from({ length: cols + 2 }, (_, c) => {
      if (r === 0 || c === 0 || r === rows + 1 || c === cols + 1) return 0;
      return occupancy[r - 1][c - 1];
    })
  );

  const start = { r: a.row + 1, c: a.col + 1 };
  const target = { r: b.row + 1, c: b.col + 1 };
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  const visited = Array.from({ length: rows + 2 }, () =>
    Array.from({ length: cols + 2 }, () => Array(4).fill(3))
  );

  const queue = [];

  dirs.forEach((dir, idx) => {
    const nr = start.r + dir[0];
    const nc = start.c + dir[1];
    if (padded[nr] && padded[nr][nc] === 0) {
      visited[nr][nc][idx] = 0;
      queue.push({ r: nr, c: nc, dir: idx, turns: 0 });
    }
  });

  while (queue.length) {
    const current = queue.shift();
    if (current.r === target.r && current.c === target.c) return true;

    for (let i = 0; i < dirs.length; i++) {
      const [dr, dc] = dirs[i];
      const nr = current.r + dr;
      const nc = current.c + dc;
      const turns = current.turns + (i === current.dir ? 0 : 1);
      if (turns > 2) continue;
      if (!padded[nr] || typeof padded[nr][nc] === "undefined") continue;
      if (!(nr === target.r && nc === target.c) && padded[nr][nc] !== 0) continue;
      if (visited[nr][nc][i] > turns) {
        visited[nr][nc][i] = turns;
        queue.push({ r: nr, c: nc, dir: i, turns });
      }
    }
  }

  return false;
}

startGame();
