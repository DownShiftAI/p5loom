// Flakes fall at a speed that depends on their size, and sway because noise pushes them sideways.
const flakes = [];

function setup() {
  createCanvas(640, 400);
  for (let i = 0; i < 400; i++) flakes.push({ x: random(width), y: random(height), r: pow(random(), 3) * 9 + 1.5, seed: random(1000) });
}

function draw() {
  background("#131b30");
  const wind = map(mouseX, 0, width, -1.5, 1.5, true);
  for (const f of flakes) {
    f.y += 0.4 + f.r * 0.28;
    f.x += wind * (f.r / 5) + (noise(f.seed, frameCount * 0.01) - 0.5) * 1.6;
    if (f.y > height + f.r) Object.assign(f, { y: -f.r, x: random(width) });
    f.x = (f.x + width) % width;
    push();
    translate(f.x, f.y);
    rotate(f.seed + frameCount * 0.01);
    stroke(238, 241, 248, 90 + f.r * 15);
    strokeWeight(max(0.6, f.r / 7));
    for (let k = 0; k < 3; k++) {
      line(-f.r, 0, f.r, 0);
      rotate(PI / 3);
    }
    pop();
  }
}
