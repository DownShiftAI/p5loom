// Perlin noise gives every place an angle. Particles follow the angles and draw the field by moving through it.
const walkers = [];

function setup() {
  createCanvas(640, 400);
  background("#131b30");
  for (let i = 0; i < 900; i++) walkers.push({ x: random(width), y: random(height), tone: random(["#6b8cf0", "#2a9dbd", "#b070d6"]) });
}

function draw() {
  strokeWeight(1);
  for (const w of walkers) {
    const angle = noise(w.x * 0.005, w.y * 0.005, frameCount * 0.0015) * TWO_PI * 3;
    const [x, y] = [w.x + cos(angle) * 1.6, w.y + sin(angle) * 1.6];
    const c = color(w.tone);
    c.setAlpha(22);
    stroke(c);
    line(w.x, w.y, x, y);
    Object.assign(w, { x, y });
    if (x < 0 || x > width || y < 0 || y > height) Object.assign(w, { x: random(width), y: random(height) });
  }
}

function mousePressed() {
  background("#131b30");
  noiseSeed(millis());
}
