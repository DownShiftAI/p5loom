// Conway's rules: a live cell with two or three neighbours lives on, and an empty one with exactly three is born.
const S = 8;
let cells, cols, rows;

function setup() {
  createCanvas(640, 400);
  frameRate(14);
  [cols, rows] = [width / S, height / S];
  scatterCells();
}

function scatterCells() {
  cells = Array.from({ length: cols * rows }, () => (random() < 0.25 ? 1 : 0));
}

const at = (x, y) => cells[((y + rows) % rows) * cols + ((x + cols) % cols)];

function draw() {
  background("#131b30");
  noStroke();
  fill("#2a9dbd");
  cells = cells.map((alive, i) => {
    const [x, y] = [i % cols, floor(i / cols)];
    if (alive) rect(x * S, y * S, S - 1, S - 1);
    let n = -alive;
    for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) n += at(x + dx, y + dy);
    return n === 3 || (alive && n === 2) ? 1 : 0;
  });
}

function mousePressed() {
  scatterCells();
}
