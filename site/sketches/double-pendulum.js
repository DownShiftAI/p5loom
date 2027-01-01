// A pendulum on a pendulum. Three start almost the same, a thousandth of a turn apart. Watch them part.
const L = 92, G = 0.35;
const TONES = ["#6b8cf0", "#e0a92e", "#dd5566"];
let arms;

function setup() {
  createCanvas(640, 400);
  begin();
}

function begin() {
  const a = random(1.7, 2.9);
  arms = TONES.map((tone, i) => ({ a: a + i * 0.001, b: a + 0.5, va: 0, vb: 0, tone, trail: [] }));
}

// Two rods of equal length and two equal weights.
function speedUp(p) {
  const d = p.a - p.b;
  const under = L * (3 - cos(2 * d));
  return [
    (-3 * G * sin(p.a) - G * sin(p.a - 2 * p.b) - 2 * sin(d) * (p.vb ** 2 * L + p.va ** 2 * L * cos(d))) / under,
    (2 * sin(d) * (2 * p.va ** 2 * L + 2 * G * cos(p.a) + p.vb ** 2 * L * cos(d))) / under,
  ];
}

function draw() {
  background("#131b30");
  translate(width / 2, 170);
  for (const p of arms) {
    for (let k = 0; k < 10; k++) {
      const [aa, ab] = speedUp(p);
      p.va += aa * 0.1;
      p.vb += ab * 0.1;
      p.a += p.va * 0.1;
      p.b += p.vb * 0.1;
    }
    const [x1, y1] = [L * sin(p.a), L * cos(p.a)];
    const [x2, y2] = [x1 + L * sin(p.b), y1 + L * cos(p.b)];
    p.trail.push([x2, y2]);
    if (p.trail.length > 160) p.trail.shift();
    noFill();
    stroke(p.tone);
    strokeWeight(1);
    beginShape();
    for (const [x, y] of p.trail) vertex(x, y);
    endShape();
    strokeWeight(3);
    line(0, 0, x1, y1);
    line(x1, y1, x2, y2);
    strokeWeight(14);
    point(x1, y1);
    point(x2, y2);
  }
}

function mousePressed() {
  begin();
}
