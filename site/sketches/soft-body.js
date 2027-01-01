// Points joined by springs, with air inside. Drag the blob and let go: it wobbles back into shape.
const N = 22;
const skin = [];

function setup() {
  createCanvas(640, 400);
  for (let i = 0; i < N; i++) skin.push({ at: p5.Vector.fromAngle((i * TWO_PI) / N, 80).add(width / 2, 120), v: createVector() });
}

function area() {
  return abs(skin.reduce((sum, p, i) => sum + p.at.x * skin[(i + 1) % N].at.y - skin[(i + 1) % N].at.x * p.at.y, 0)) / 2;
}

function draw() {
  for (let k = 0; k < 4; k++) {
    const press = constrain((20000 - area()) / 20000, -1, 1) * 1.1;
    skin.forEach((p, i) => {
      const [before, next] = [skin[(i + N - 1) % N], skin[(i + 1) % N]];
      for (const o of [before, next]) {
        const way = p5.Vector.sub(o.at, p.at);
        p.v.add(way.setMag(0.12 * (way.mag() - 23)));
      }
      const along = p5.Vector.sub(next.at, before.at).normalize();
      p.v.add(along.y * press, -along.x * press).add(0, 0.05);
    });
    for (const p of skin) {
      if (mouseIsPressed && dist(mouseX, mouseY, p.at.x, p.at.y) < 45) p.v.add((mouseX - p.at.x) * 0.03, (mouseY - p.at.y) * 0.03);
      p.v.mult(0.975);
      p.at.add(p.v);
      if (p.at.y > height - 20) {
        p.at.y = height - 20;
        p.v.y *= -0.4;
        p.v.x *= 0.9;
      }
      p.at.x = constrain(p.at.x, 4, width - 4);
    }
  }
  background("#131b30");
  noStroke();
  fill("#29334d");
  rect(0, height - 18, width, 18);
  fill("#2f9e6c");
  beginShape();
  for (let i = 0; i < N + 3; i++) curveVertex(skin[i % N].at.x, skin[i % N].at.y);
  endShape();
  const middle = skin.reduce((m, p) => m.add(p.at), createVector()).div(N);
  for (const side of [-22, 22]) {
    fill("#eef1f8");
    circle(middle.x + side, middle.y - 12, 22);
    fill("#131b30");
    circle(middle.x + side + constrain((mouseX - middle.x) / 60, -5, 5), middle.y - 12 + constrain((mouseY - middle.y) / 60, -5, 5), 10);
  }
}
