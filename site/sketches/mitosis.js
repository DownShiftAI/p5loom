// Click a cell and it divides: two cells appear, each with half the area.
let cells;

function setup() {
  createCanvas(640, 400);
  cells = [makeCell(width / 2 - 90, height / 2, 90), makeCell(width / 2 + 90, height / 2, 90)];
}

const makeCell = (x, y, d) => ({ x, y, d, seed: random(1000) });

function draw() {
  background("#131b30");
  for (const c of cells) {
    c.x = constrain(c.x + random(-1.5, 1.5), c.d / 2, width - c.d / 2);
    c.y = constrain(c.y + random(-1.5, 1.5), c.d / 2, height - c.d / 2);
    stroke("#b070d6");
    strokeWeight(2);
    fill(176, 112, 214, 90);
    beginShape();
    for (let a = 0; a < TWO_PI; a += 0.15) {
      const r = (c.d / 2) * (0.9 + 0.2 * noise(c.seed + cos(a) + 1, sin(a) + 1, frameCount * 0.01));
      vertex(c.x + r * cos(a), c.y + r * sin(a));
    }
    endShape(CLOSE);
    noStroke();
    fill("#e0a92e");
    circle(c.x, c.y, c.d * 0.2);
  }
  fill("#a3aec4");
  text(`${cells.length} cells. Click one to divide it.`, 14, height - 14);
}

function mousePressed() {
  const at = cells.findIndex((c) => dist(mouseX, mouseY, c.x, c.y) < c.d / 2);
  if (at < 0 || cells[at].d < 12) return;
  const [c] = cells.splice(at, 1);
  const d = c.d / sqrt(2);
  cells.push(makeCell(c.x - d / 2, c.y, d), makeCell(c.x + d / 2, c.y, d));
}
