// r = cos(k * angle). With k = n / d you get n petals, or 2n, or a tangle that needs d turns to close.
let n, d;

function setup() {
  createCanvas(640, 400);
  n = createSlider(1, 12, 5, 1).parent(createElement("label", "n"));
  d = createSlider(1, 12, 3, 1).parent(createElement("label", "d"));
}

function draw() {
  background("#131b30");
  translate(width / 2, height / 2);
  const k = n.value() / d.value();
  const end = TWO_PI * d.value();
  const until = min(end, ((frameCount % 480) / 300) * end);
  noFill();
  strokeWeight(2);
  stroke("#dd5566");
  beginShape();
  for (let a = 0; a <= until; a += 0.02) vertex(185 * cos(k * a) * cos(a), 185 * cos(k * a) * sin(a));
  endShape();
  noStroke();
  fill("#a3aec4");
  text(`k = ${n.value()} / ${d.value()}`, 14 - width / 2, 24 - height / 2);
}
