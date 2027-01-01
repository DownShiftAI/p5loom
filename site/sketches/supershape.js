// One formula by Johan Gielis makes stars, flowers and shells. Each slider is one letter in it.
let m, n1, n2;

function setup() {
  createCanvas(640, 400);
  m = createSlider(0, 20, 7, 1).parent(createElement("label", "Corners"));
  n1 = createSlider(0.1, 4, 0.5, 0.05).parent(createElement("label", "Pinch"));
  n2 = createSlider(0.1, 4, 1.2, 0.05).parent(createElement("label", "Round"));
}

function radiusAt(a) {
  const part = abs(cos((m.value() * a) / 4)) ** n2.value() + abs(sin((m.value() * a) / 4)) ** n2.value();
  return part ** (-1 / n1.value());
}

function draw() {
  background("#131b30");
  translate(width / 2, height / 2);
  rotate(frameCount * 0.003);
  const edge = [];
  for (let a = 0; a < TWO_PI; a += 0.01) edge.push([a, radiusAt(a)]);
  const most = max(edge.map(([, r]) => r));
  noFill();
  for (let k = 1; k <= 8; k++) {
    stroke(lerpColor(color("#dd5566"), color("#e0a92e"), k / 8));
    strokeWeight(1.5);
    beginShape();
    for (const [a, r] of edge) vertex((r / most) * 23 * k * cos(a), (r / most) * 23 * k * sin(a));
    endShape(CLOSE);
  }
}
