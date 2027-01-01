// 4 - 4/3 + 4/5 - 4/7 + ... jumps over pi and back, a little closer each time. It is right, but very slow.
let sum = 0, n = 0;
const list = [];

function setup() {
  createCanvas(640, 400);
}

function draw() {
  if (frameCount % 4 === 0 && n < 120) {
    sum += (n % 2 ? -4 : 4) / (2 * n + 1);
    list.push(sum);
    n += 1;
  }
  background("#131b30");
  const at = (v) => map(v, 2.5, 4.1, height - 40, 50);
  stroke("#dd5566");
  line(0, at(PI), width, at(PI));
  const step = (width - 40) / max(20, list.length);
  noFill();
  stroke("#6b8cf0");
  strokeWeight(2);
  beginShape();
  list.forEach((v, i) => vertex(20 + i * step, at(v)));
  endShape();
  stroke("#e0a92e");
  strokeWeight(6);
  list.forEach((v, i) => point(20 + i * step, at(v)));
  strokeWeight(1);
  noStroke();
  fill("#eef1f8");
  text(`${n} terms: ${nf(sum, 1, 5)}`, 14, 24);
  fill("#dd5566");
  text("pi", width - 20, at(PI) - 6);
}
