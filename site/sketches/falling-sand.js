// Each grain falls if it can, or slides left or right. Drag to pour. The colour slowly changes.
const S = 5;
let grid, cols, rows, tone = 200;

function setup() {
  createCanvas(640, 400);
  colorMode(HSB, 360, 100, 100);
  noStroke();
  [cols, rows] = [width / S, height / S];
  grid = new Array(cols * rows).fill(0);
}

function pour(px, py) {
  const [x, y] = [floor(px / S), floor(py / S)];
  for (let i = 0; i < 8; i++) {
    const [gx, gy] = [x + floor(random(-3, 4)), y + floor(random(-3, 4))];
    if (gx >= 0 && gx < cols && gy >= 0 && gy < rows && !grid[gy * cols + gx]) grid[gy * cols + gx] = tone;
  }
  tone = (tone % 360) + 0.6;
}

function draw() {
  background("#131b30");
  if (mouseIsPressed) pour(mouseX, mouseY);
  else if (frameCount < 900) pour(width / 2 + 180 * sin(frameCount * 0.02), 30);
  for (let y = rows - 1; y >= 0; y--) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      if (!grid[i]) continue;
      fill(grid[i], 55, 90);
      rect(x * S, y * S, S, S);
      if (y === rows - 1) continue;
      const side = random() < 0.5 ? -1 : 1;
      const free = [0, side, -side].find((d) => x + d >= 0 && x + d < cols && !grid[i + cols + d]);
      if (free === undefined) continue;
      grid[i + cols + free] = grid[i];
      grid[i] = 0;
    }
  }
}
