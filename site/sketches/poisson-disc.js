// Dots that look random but are never too close. Trees in a forest and cells in an eye are spread like this.
const R = 13;
const CELL = R / Math.SQRT2;
let grid, active, cols, rows;

function setup() {
  createCanvas(640, 400);
  [cols, rows] = [ceil(width / CELL), ceil(height / CELL)];
  begin();
}

function begin() {
  background("#131b30");
  grid = new Array(cols * rows);
  active = [];
  place(createVector(width / 2, height / 2));
}

function place(p) {
  grid[floor(p.y / CELL) * cols + floor(p.x / CELL)] = p;
  active.push(p);
  stroke(lerpColor(color("#e0a92e"), color("#b070d6"), min(1, dist(p.x, p.y, width / 2, height / 2) / 330)));
  strokeWeight(7);
  point(p.x, p.y);
}

function fits(p) {
  if (p.x < 0 || p.y < 0 || p.x >= width || p.y >= height) return false;
  const [i, j] = [floor(p.x / CELL), floor(p.y / CELL)];
  for (let y = max(0, j - 2); y <= min(rows - 1, j + 2); y++) {
    for (let x = max(0, i - 2); x <= min(cols - 1, i + 2); x++) {
      const other = grid[y * cols + x];
      if (other && p5.Vector.dist(p, other) < R) return false;
    }
  }
  return true;
}

function draw() {
  for (let n = 0; n < 12 && active.length; n++) {
    const from = random(active);
    let placed = false;
    for (let k = 0; k < 25 && !placed; k++) {
      const p = p5.Vector.random2D().mult(random(R, 2 * R)).add(from);
      placed = fits(p);
      if (placed) place(p);
    }
    if (!placed) active.splice(active.indexOf(from), 1);
  }
}

function mousePressed() {
  begin();
}
