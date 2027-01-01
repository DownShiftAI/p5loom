// The slope of a curve at a point. Bring a second point closer: the line through both becomes the tangent.
let gap;

function setup() {
  createCanvas(640, 400);
  gap = createSlider(0.01, 2, 1.2, 0.01).parent(createElement("label", "Gap h"));
}

const f = (x) => 0.9 * Math.sin(1.3 * x) + 0.12 * x * x - 0.6;
const px = (x) => map(x, -4, 4, 0, width);
const py = (y) => map(y, -2, 3, height, 0);

function draw() {
  background("#131b30");
  stroke("#29334d");
  strokeWeight(1);
  line(0, py(0), width, py(0));
  line(px(0), 0, px(0), height);
  noFill();
  stroke("#6b8cf0");
  strokeWeight(3);
  beginShape();
  for (let x = -4; x <= 4; x += 0.04) vertex(px(x), py(f(x)));
  endShape();
  const x = mouseX || mouseY ? map(mouseX, 0, width, -4, 4, true) : 2.6 * sin(frameCount * 0.01);
  const h = gap.value();
  const slope = (f(x + h) - f(x)) / h;
  stroke("#e0a92e");
  strokeWeight(2);
  line(px(x - 6), py(f(x) - 6 * slope), px(x + 6), py(f(x) + 6 * slope));
  strokeWeight(12);
  point(px(x), py(f(x)));
  stroke("#dd5566");
  point(px(x + h), py(f(x + h)));
  noStroke();
  fill("#eef1f8");
  text(`slope ${nf(slope, 1, 3)} with h = ${h}`, 14, 24);
}
