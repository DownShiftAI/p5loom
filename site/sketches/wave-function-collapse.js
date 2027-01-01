// Each cell starts as every tile at once. Fix the cell with the fewest choices, then remove what its neighbours rule out.
// A tile is four sides: up, right, down, left. 1 means a track leaves by that side.
const TILES = ["0000", "1101", "1110", "0111", "1011", "1010", "0101", "1100", "0110", "0011", "1001"];
const S = 20;
let cols, rows, cells;

function setup() {
  createCanvas(640, 400);
  [cols, rows] = [width / S, height / S];
  begin();
}

function begin() {
  background("#131b30");
  cells = Array.from({ length: cols * rows }, () => ({ options: TILES, fixed: false }));
}

function around(i) {
  const [x, y] = [i % cols, floor(i / cols)];
  return [y > 0 && i - cols, x < cols - 1 && i + 1, y < rows - 1 && i + cols, x > 0 && i - 1];
}

function draw() {
  for (let n = 0; n < 3; n++) {
    const waiting = cells.filter((c) => !c.fixed);
    if (!waiting.length) return;
    const fewest = min(waiting.map((c) => c.options.length));
    const cell = random(waiting.filter((c) => c.options.length === fewest));
    const first = cells.indexOf(cell);
    const tile = random(cell.options);
    const before = cells.map((c) => c.options);
    cell.options = [tile];
    if (spread(first)) {
      cell.fixed = true;
      show(first, tile);
      continue;
    }
    // A dead end: some cell has no choice left. Take this tile back and never try it here again.
    cells.forEach((c, i) => (c.options = before[i]));
    cell.options = cell.options.filter((t) => t !== tile);
    if (!cell.options.length || !spread(first)) return begin();
  }
}

// Removes what the neighbours now rule out. False if a cell is left with nothing.
function spread(from) {
  const queue = [from];
  while (queue.length) {
    const i = queue.pop();
    for (const [side, j] of around(i).entries()) {
      if (j === false) continue;
      const allowed = new Set(cells[i].options.map((t) => t[side]));
      const kept = cells[j].options.filter((t) => allowed.has(t[(side + 2) % 4]));
      if (!kept.length) return false;
      if (kept.length < cells[j].options.length) {
        cells[j].options = kept;
        queue.push(j);
      }
    }
  }
  return true;
}

function show(i, tile) {
  push();
  translate((i % cols) * S + S / 2, floor(i / cols) * S + S / 2);
  stroke("#2a9dbd");
  strokeWeight(5);
  for (const side of tile) {
    if (side === "1") line(0, 0, 0, -S / 2);
    rotate(HALF_PI);
  }
  pop();
}

function mousePressed() {
  begin();
}
