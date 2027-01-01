// Jump half way to a corner picked at random, mark the place, and repeat. Chance draws a perfect pattern.
let corners, at, count;

function setup() {
  createCanvas(640, 400);
  corners = createSlider(3, 8, 3, 1).parent(createElement("label", "Corners"));
  corners.input(begin);
  begin();
}

function begin() {
  background("#131b30");
  at = createVector(width / 2, height / 2);
  count = 0;
}

function draw() {
  const n = corners.value();
  const jump = [0.5, 0.6, 0.618, 0.667, 0.692, 0.707][n - 3]; // far enough that the copies just touch
  const TONES = ["#6b8cf0", "#e0a92e", "#2a9dbd", "#dd5566", "#b070d6", "#2f9e6c", "#eef1f8", "#a3aec4"];
  strokeWeight(1);
  for (let i = 0; i < 1200 && count < 120000; i++, count++) {
    const k = floor(random(n));
    at.lerp(p5.Vector.fromAngle(-HALF_PI + (k * TWO_PI) / n, 190).add(width / 2, height / 2 + (n === 3 ? 45 : 0)), jump);
    stroke(TONES[k]);
    if (count > 10) point(at.x, at.y);
  }
}
