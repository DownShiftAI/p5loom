// A wheel rolls on a wheel that rolls on a wheel. Each is smaller and turns faster, and the last one holds the pen.
let speed, trail;

function setup() {
  createCanvas(640, 400);
  speed = createSlider(-9, 9, -4, 1).parent(createElement("label", "Speed of each next wheel"));
  speed.input(begin);
  begin();
}

function begin() {
  trail = [];
}

function draw() {
  background("#131b30");
  translate(width / 2, height / 2);
  let pen;
  for (let n = 0; n < 12; n++) {
    const a = (trail.length * TWO_PI) / 4000;
    pen = [{ x: 0, y: 0, r: 105 }];
    for (let k = 1; k < 7; k++) {
      const big = pen.at(-1);
      const r = big.r / 3;
      const turn = a * speed.value() ** (k - 1) - HALF_PI;
      pen.push({ x: big.x + (big.r + r) * cos(turn), y: big.y + (big.r + r) * sin(turn), r });
    }
    if (trail.length <= 4000) trail.push(pen.at(-1));
  }
  noFill();
  stroke("#29334d");
  for (const w of pen) circle(w.x, w.y, w.r * 2);
  stroke("#e0a92e");
  strokeWeight(1.6);
  beginShape();
  for (const p of trail) vertex(p.x, p.y);
  endShape();
  strokeWeight(1);
}
