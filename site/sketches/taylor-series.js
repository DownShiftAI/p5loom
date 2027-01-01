// Build a sine wave from powers of x: x - x^3/6 + x^5/120... Each new term makes the match hold for longer.
let terms;

function setup() {
  createCanvas(640, 400);
  terms = createSlider(1, 12, 3, 1).parent(createElement("label", "Terms"));
}

function draw() {
  background("#131b30");
  const px = (x) => width / 2 + x * 32;
  const py = (y) => height / 2 - y * 80;
  stroke("#29334d");
  strokeWeight(1);
  line(0, py(0), width, py(0));
  line(px(0), 0, px(0), height);
  const near = (x) => {
    let [sum, term] = [x, x];
    for (let n = 1; n < terms.value(); n++) {
      term *= (-x * x) / (2 * n * (2 * n + 1));
      sum += term;
    }
    return sum;
  };
  noFill();
  strokeWeight(3);
  for (const [f, tone] of [[sin, "#6b8cf0"], [near, "#e0a92e"]]) {
    stroke(tone);
    beginShape();
    for (let x = -10; x <= 10; x += 0.05) vertex(px(x), py(constrain(f(x), -4, 4)));
    endShape();
  }
  noStroke();
  fill("#6b8cf0");
  text("sine", 14, 24);
  fill("#e0a92e");
  text(`${terms.value()} ${terms.value() === 1 ? "term" : "terms"}`, 54, 24);
}
