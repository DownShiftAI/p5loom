// Smoke: each particle is born at the chimney, drifts up with a little randomness, and fades away.
const puffs = [];

function setup() {
  createCanvas(640, 400);
  noStroke();
}

function draw() {
  background("#131b30");
  const wind = map(mouseX, 0, width, -0.06, 0.06, true);
  for (let i = 0; i < 4; i++) puffs.push({ x: width / 2 + random(-8, 8), y: height - 60, vx: random(-0.7, 0.7), vy: random(-3.4, -1.6), life: 1 });
  for (let i = puffs.length - 1; i >= 0; i--) {
    const p = puffs[i];
    p.vx += wind;
    p.x += p.vx;
    p.y += p.vy;
    p.life -= 0.008;
    if (p.life <= 0) {
      puffs.splice(i, 1);
      continue;
    }
    fill(163, 174, 196, 70 * p.life);
    circle(p.x, p.y, 16 + 46 * (1 - p.life));
  }
  fill("#dd5566");
  rect(width / 2 - 16, height - 60, 32, 60);
  fill("#a3aec4");
  text("Move the pointer left or right to change the wind.", 14, 24);
}
