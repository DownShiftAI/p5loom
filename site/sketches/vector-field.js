// At each place an arrow shows which way things flow. Here the field is a predator and its prey, going round and round.
const dots = [];

function setup() {
  createCanvas(640, 400);
  for (let i = 0; i < 240; i++) dots.push({ x: random(0.1, 4), y: random(0.1, 2.5) });
}

// Lotka and Volterra: prey grow until predators eat them; predators starve without prey.
const flow = (x, y) => [x * (1 - y), y * (x - 1) * 0.8];
const px = (x) => map(x, 0, 4, 20, width - 10);
const py = (y) => map(y, 0, 2.5, height - 20, 10);

function draw() {
  background("#131b30");
  for (let x = 0.1; x < 4; x += 0.18) {
    for (let y = 0.08; y < 2.5; y += 0.17) {
      const [u, v] = flow(x, y);
      const a = atan2(-v * 152, u * 152);
      stroke(lerpColor(color("#29334d"), color("#6b8cf0"), min(1, sqrt(u * u + v * v))));
      strokeWeight(1.5);
      const [X, Y] = [px(x), py(y)];
      line(X, Y, X + 13 * cos(a), Y + 13 * sin(a));
    }
  }
  stroke("#e0a92e");
  strokeWeight(5);
  for (const d of dots) {
    const [u, v] = flow(d.x, d.y);
    d.x += u * 0.015;
    d.y += v * 0.015;
    if (random() < 0.004) Object.assign(d, { x: random(0.1, 4), y: random(0.1, 2.5) });
    point(px(d.x), py(d.y));
  }
  noStroke();
  fill("#131b30");
  rect(0, 4, 112, 24);
  rect(width - 96, height - 20, 96, 20);
  fill("#eef1f8");
  text("more prey →", width - 90, height - 6);
  text("↑ more predators", 8, 20);
}
