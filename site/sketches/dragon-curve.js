// Copy the curve, turn the copy a quarter turn about its end, and join them. Fold a strip of paper and you get the same.
let points, turning = 0, folds = 0;

function setup() {
  createCanvas(640, 400);
  points = [createVector(0, 0), createVector(0, -1)];
}

function draw() {
  background("#131b30");
  const end = points.at(-1);
  const copy = points.slice(0, -1).reverse().map((p) => p5.Vector.sub(p, end).rotate(HALF_PI * turning).add(end));
  const all = points.concat(copy);
  const xs = all.map((p) => p.x);
  const ys = all.map((p) => p.y);
  const size = min(560 / (max(...xs) - min(...xs) + 0.01), 330 / (max(...ys) - min(...ys) + 0.01), 120);
  translate(width / 2 - ((max(...xs) + min(...xs)) / 2) * size, height / 2 - ((max(...ys) + min(...ys)) / 2) * size);
  noFill();
  strokeWeight(1.6);
  trace(points, "#6b8cf0", size);
  trace([end, ...copy], "#e0a92e", size);
  turning = min(1, turning + 0.018);
  if (turning < 1) return;
  turning = 0;
  folds += 1;
  points = folds > 11 ? points.slice(0, 2) : all;
  if (folds > 11) folds = 0;
}

function trace(list, tone, size) {
  stroke(tone);
  beginShape();
  for (const p of list) vertex(p.x * size, p.y * size);
  endShape();
}
