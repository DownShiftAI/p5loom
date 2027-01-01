// Each column is a circle at one speed, each row at another. Where they meet, x from one and y from the other draw a curve.
const S = 64;
const paths = new Map();

function setup() {
  createCanvas(640, 448);
}

function draw() {
  const a = frameCount * 0.015;
  background("#131b30");
  noFill();
  if (a > TWO_PI * 1.05) {
    frameCount = 0;
    paths.clear();
  }
  const dial = (x, y, n) => {
    stroke("#a3aec4");
    strokeWeight(1);
    circle(x, y, S * 0.76);
    strokeWeight(6);
    point(x + S * 0.38 * cos(a * n - HALF_PI), y + S * 0.38 * sin(a * n - HALF_PI));
  };
  for (let i = 1; i < 10; i++) dial((i + 0.5) * S, S / 2, i);
  for (let j = 1; j < 7; j++) dial(S / 2, (j + 0.5) * S, j);
  strokeWeight(1.6);
  for (let i = 1; i < 10; i++) {
    for (let j = 1; j < 7; j++) {
      const path = paths.get(`${i},${j}`) ?? [];
      path.push([(i + 0.5) * S + S * 0.38 * cos(a * i - HALF_PI), (j + 0.5) * S + S * 0.38 * sin(a * j - HALF_PI)]);
      paths.set(`${i},${j}`, path);
      stroke(i === j ? "#e0a92e" : "#6b8cf0");
      beginShape();
      for (const [x, y] of path) vertex(x, y);
      endShape();
    }
  }
}
