// Two balls that meet swap the part of their speed that points along the line between them, weighted by mass.
const balls = [];

function setup() {
  createCanvas(640, 400);
  noStroke();
  while (balls.length < 28) {
    const r = random(8, 30);
    const at = createVector(random(r, width - r), random(r, height - r));
    if (balls.every((b) => p5.Vector.dist(b.at, at) > b.r + r)) balls.push({ at, r, m: r * r, v: p5.Vector.random2D().mult(random(1, 3.5)) });
  }
}

function draw() {
  background("#131b30");
  for (const b of balls) {
    b.at.add(b.v);
    if (b.at.x < b.r || b.at.x > width - b.r) b.v.x *= -1;
    if (b.at.y < b.r || b.at.y > height - b.r) b.v.y *= -1;
    b.at.set(constrain(b.at.x, b.r, width - b.r), constrain(b.at.y, b.r, height - b.r));
  }
  for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) collide(balls[i], balls[j]);
  let energy = 0;
  for (const b of balls) {
    fill(lerpColor(color("#2a9dbd"), color("#dd5566"), min(1, b.v.mag() / 6)));
    circle(b.at.x, b.at.y, b.r * 2);
    energy += 0.5 * b.m * b.v.magSq();
  }
  fill("#eef1f8");
  text(`Total energy: ${round(energy)} (it never changes)`, 14, 24);
}

function collide(a, b) {
  const n = p5.Vector.sub(b.at, a.at);
  const overlap = a.r + b.r - n.mag();
  if (overlap <= 0) return;
  n.normalize();
  a.at.add(p5.Vector.mult(n, -overlap / 2));
  b.at.add(p5.Vector.mult(n, overlap / 2));
  const closing = p5.Vector.sub(a.v, b.v).dot(n);
  if (closing <= 0) return;
  const push = (2 * closing) / (a.m + b.m);
  a.v.sub(p5.Vector.mult(n, push * b.m));
  b.v.add(p5.Vector.mult(n, push * a.m));
}
