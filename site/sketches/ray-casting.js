// Send a line in every direction and stop it at the first wall. What is left is light and shadow.
const walls = [];

function setup() {
  createCanvas(640, 400);
  for (let i = 0; i < 6; i++) walls.push([random(width), random(height), random(width), random(height)]);
  walls.push([0, 0, width, 0], [width, 0, width, height], [width, height, 0, height], [0, height, 0, 0]);
}

function hit(x, y, dx, dy, [x1, y1, x2, y2]) {
  const under = (x1 - x2) * dy - (y1 - y2) * dx;
  if (abs(under) < 1e-9) return Infinity;
  const t = ((x1 - x) * dy - (y1 - y) * dx) / under;
  const u = ((x1 - x2) * (y1 - y) - (y1 - y2) * (x1 - x)) / under;
  return t >= 0 && t <= 1 && u > 0 ? u : Infinity;
}

function draw() {
  background("#131b30");
  const moved = mouseX || mouseY;
  const x = moved ? constrain(mouseX, 1, width - 1) : 320 + 180 * cos(frameCount * 0.012);
  const y = moved ? constrain(mouseY, 1, height - 1) : 200 + 110 * sin(frameCount * 0.017);
  noStroke();
  fill(224, 169, 46, 120);
  beginShape();
  for (let a = 0; a < TWO_PI; a += TWO_PI / 720) {
    const far = min(walls.map((w) => hit(x, y, cos(a), sin(a), w)));
    vertex(x + far * cos(a), y + far * sin(a));
  }
  endShape(CLOSE);
  stroke("#eef1f8");
  strokeWeight(4);
  for (const w of walls) line(...w);
  strokeWeight(14);
  point(x, y);
}
