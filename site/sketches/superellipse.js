// |x/a|^n + |y/b|^n = 1. With n = 2 it is an ellipse. Piet Hein used n = 2.5 for a square in Stockholm.
let power;

function setup() {
  createCanvas(640, 400);
  power = createSlider(0.3, 8, 2.5, 0.1).parent(createElement("label", "n"));
}

function draw() {
  const n = power.value();
  background("#131b30");
  translate(width / 2, height / 2);
  stroke("#6b8cf0");
  strokeWeight(3);
  fill(107, 140, 240, 70);
  beginShape();
  for (let a = 0; a < TWO_PI; a += 0.01) {
    const [c, s] = [cos(a), sin(a)];
    vertex(220 * Math.sign(c) * abs(c) ** (2 / n), 150 * Math.sign(s) * abs(s) ** (2 / n));
  }
  endShape(CLOSE);
  noStroke();
  fill("#eef1f8");
  textAlign(CENTER);
  text(`n = ${n}`, 0, 4);
}
