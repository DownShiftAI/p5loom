// Circles that turn at 1, 3, 5... times the speed, each smaller than the last. Their sum draws a square wave.
let circles;
const wave = [];

function setup() {
  createCanvas(640, 400);
  circles = createSlider(1, 30, 5, 1).parent(createElement("label", "Circles"));
}

function draw() {
  background("#131b30");
  translate(160, height / 2);
  let [x, y] = [0, 0];
  for (let i = 0; i < circles.value(); i++) {
    const n = 2 * i + 1;
    const r = 75 * (4 / (n * PI));
    const [px, py] = [x, y];
    x += r * cos(n * frameCount * 0.025);
    y += r * sin(n * frameCount * 0.025);
    noFill();
    stroke("#3a4666");
    circle(px, py, r * 2);
    stroke("#eef1f8");
    line(px, py, x, y);
  }
  wave.unshift(y);
  if (wave.length > 310) wave.pop();
  stroke("#3a4666");
  line(x, y, 160, y);
  stroke("#e0a92e");
  strokeWeight(2.5);
  noFill();
  beginShape();
  wave.forEach((v, i) => vertex(160 + i, v));
  endShape();
  strokeWeight(1);
}
