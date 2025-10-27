const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const sizeEl = document.getElementById("size");
const seedsEl = document.getElementById("seeds");
const newBtn = document.getElementById("new");
const stepBtn = document.getElementById("step");
const autoBtn = document.getElementById("auto");
const stopBtn = document.getElementById("stop");
const statsEl = document.getElementById("stats");

const palette = ["#60a5fa", "#34d399", "#f472b6", "#f59e0b", "#a78bfa", "#f87171", "#22d3ee", "#c4b5fd", "#bef264", "#fb7185", "#38bdf8", "#facc15"];

let size = 16;
let grid = [];
let fronts = [];
let timer = null;
let collisions = 0;

function clampInt(v, min, max, fallback) {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n)) return fallback;
  if (n < min) return min;
  if (n > max) return max;
  return n;
}

function key(r, c) {
  return `${r},${c}`;
}

function initBoard() {
  size = clampInt(sizeEl.value, 8, 30, 16);
  const seedCount = clampInt(seedsEl.value, 2, 12, 5);

  grid = Array.from({ length: size }, () => Array(size).fill(-1));
  fronts = [];
  collisions = 0;

  const used = new Set();
  for (let i = 0; i < seedCount; i += 1) {
    let r = 0;
    let c = 0;
    do {
      r = Math.floor(Math.random() * size);
      c = Math.floor(Math.random() * size);
    } while (used.has(key(r, c)));

    used.add(key(r, c));
    grid[r][c] = i;
    fronts.push([{ r, c }]);
  }

  draw();
  setStats();
}

function neighbors(r, c) {
  return [
    { r: r - 1, c },
    { r: r + 1, c },
    { r, c: c - 1 },
    { r, c: c + 1 }
  ].filter((p) => p.r >= 0 && p.c >= 0 && p.r < size && p.c < size);
}

function stepGrowth() {
  const claims = new Map();

  for (let id = 0; id < fronts.length; id += 1) {
    const front = fronts[id];
    const next = [];

    for (const cell of front) {
      for (const nb of neighbors(cell.r, cell.c)) {
        if (grid[nb.r][nb.c] !== -1) continue;
        const k = key(nb.r, nb.c);
        if (!claims.has(k)) claims.set(k, []);
        claims.get(k).push(id);
      }
    }

    fronts[id] = next;
  }

  let filled = 0;
  claims.forEach((owners, k) => {
    const [r, c] = k.split(",").map(Number);
    if (owners.length === 1) {
      const id = owners[0];
      grid[r][c] = id;
      fronts[id].push({ r, c });
      filled += 1;
    } else {
      collisions += 1;
      const id = owners[Math.floor(Math.random() * owners.length)];
      grid[r][c] = id;
      fronts[id].push({ r, c });
      filled += 1;
    }
  });

  draw();
  setStats();

  if (filled === 0 && timer) {
    stopAuto();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const cs = Math.floor(Math.min(canvas.width, canvas.height) / size);
  const x0 = Math.floor((canvas.width - size * cs) / 2);
  const y0 = Math.floor((canvas.height - size * cs) / 2);

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const id = grid[r][c];
      ctx.fillStyle = id === -1 ? "#0b1220" : palette[id % palette.length];
      ctx.fillRect(x0 + c * cs, y0 + r * cs, cs - 1, cs - 1);
    }
  }
}

function setStats() {
  let empty = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (grid[r][c] === -1) empty += 1;
    }
  }

  statsEl.textContent = `Empty: ${empty} | Collisions: ${collisions}`;
}

function startAuto() {
  if (timer) return;
  timer = setInterval(stepGrowth, 120);
}

function stopAuto() {
  if (!timer) return;
  clearInterval(timer);
  timer = null;
}

newBtn.addEventListener("click", () => {
  stopAuto();
  initBoard();
});
stepBtn.addEventListener("click", stepGrowth);
autoBtn.addEventListener("click", startAuto);
stopBtn.addEventListener("click", stopAuto);

initBoard();
