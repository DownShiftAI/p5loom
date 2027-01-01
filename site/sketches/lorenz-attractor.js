// Three short equations for warm air. The path never repeats and never leaves this shape. It is where chaos began.
const path = [];
let p = { x: 0.1, y: 0, z: 0 };

function setup() {
  createCanvas(640, 400);
  colorMode(HSB, 360, 100, 100);
}

function draw() {
  background("#131b30");
  for (let i = 0; i < 5; i++) {
    const dt = 0.008;
    p = { x: p.x + 10 * (p.y - p.x) * dt, y: p.y + (p.x * (28 - p.z) - p.y) * dt, z: p.z + (p.x * p.y - (8 / 3) * p.z) * dt };
    path.push(p);
  }
  if (path.length > 3000) path.splice(0, 5);
  const turn = frameCount * 0.005;
  translate(width / 2, height - 12);
  strokeWeight(1.4);
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    stroke(190 + (i / path.length) * 130, 60, 92);
    line((a.x * cos(turn) - a.y * sin(turn)) * 9, -a.z * 7.6, (b.x * cos(turn) - b.y * sin(turn)) * 9, -b.z * 7.6);
  }
}
