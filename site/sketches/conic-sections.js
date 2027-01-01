// Every point at a fixed ratio of distances: to a dot, and to a line. Below 1 an ellipse, 1 a parabola, above 1 a hyperbola.
let ratio;

function setup() {
  createCanvas(640, 400);
  ratio = createSlider(0.2, 2, 0.7, 0.05).parent(createElement("label", "Ratio"));
}

function draw() {
  background("#131b30");
  const e = ratio.value();
  const [fx, fy, line_] = [250, 200, 110]; // the dot, and the line at x = 110
  const gap = fx - line_;
  const at = (a) => (e * gap) / (1 - e * cos(a));
  stroke("#a3aec4");
  strokeWeight(2);
  line(line_, 0, line_, height);
  noFill();
  stroke(e < 1 ? "#6b8cf0" : e === 1 ? "#2f9e6c" : "#b070d6");
  strokeWeight(3);
  let open = false;
  for (let a = 0; a <= TWO_PI + 0.01; a += 0.01) {
    const r = at(a);
    const good = r > 0 && r < 1500;
    if (good && !open) beginShape();
    if (!good && open) endShape();
    open = good;
    if (good) vertex(fx + r * cos(a), fy - r * sin(a));
  }
  if (open) endShape();
  const a = PI + 1.7 * sin(frameCount * 0.012);
  const r = at(a);
  const [x, y] = [fx + r * cos(a), fy - r * sin(a)];
  strokeWeight(2);
  stroke("#e0a92e");
  line(x, y, fx, fy);
  stroke("#dd5566");
  line(x, y, line_, y);
  strokeWeight(11);
  stroke("#e0a92e");
  point(fx, fy);
  stroke("#eef1f8");
  point(x, y);
  noStroke();
  fill("#eef1f8");
  text(`${e < 1 ? "ellipse" : e === 1 ? "parabola" : "hyperbola"}: ${round(r)} / ${round(abs(x - line_))} = ${e}`, 330, 24);
}
