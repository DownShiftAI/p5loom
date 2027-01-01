// Fill the space under a curve with thin bars and add them up. More bars, less error: that is an integral.
let bars;

function setup() {
  createCanvas(640, 400);
  bars = createSlider(2, 120, 10, 1).parent(createElement("label", "Bars"));
}

const f = (x) => 1.6 + Math.sin(x) + 0.5 * Math.sin(2.3 * x);

function draw() {
  background("#131b30");
  const [from, to, n] = [0, 7, bars.value()];
  const px = (x) => map(x, from, to, 30, width - 30);
  const py = (y) => map(y, 0, 3.4, height - 40, 40);
  const w = (to - from) / n;
  let sum = 0;
  stroke("#131b30");
  strokeWeight(n > 70 ? 0.4 : 1);
  fill(42, 157, 189, 190);
  for (let i = 0; i < n; i++) {
    const x = from + i * w;
    const high = f(x + w / 2);
    sum += high * w;
    rect(px(x), py(high), px(x + w) - px(x), py(0) - py(high));
  }
  noFill();
  stroke("#e0a92e");
  strokeWeight(3);
  beginShape();
  for (let x = from; x <= to; x += 0.03) vertex(px(x), py(f(x)));
  endShape();
  const exact = 1.6 * 7 - (Math.cos(7) - 1) - (0.5 / 2.3) * (Math.cos(2.3 * 7) - 1);
  noStroke();
  fill("#eef1f8");
  text(`${n} bars: ${nf(sum, 1, 4)}     exact: ${nf(exact, 1, 4)}`, 30, 24);
}
