// Drop needles on a floor of lines. 2 x needles / crossings comes close to pi, though there is no circle in sight.
let needles = 0, crossings = 0;
const GAP = 80, LEN = 80;

function setup() {
  createCanvas(640, 400);
  floorLines();
}

function floorLines() {
  background("#131b30");
  stroke("#a3aec4");
  strokeWeight(1);
  for (let y = GAP / 2; y < height; y += GAP) line(0, y, width, y);
}

function draw() {
  if (needles % 400 === 0) floorLines();
  for (let i = 0; i < 2; i++) {
    const [x, y, a] = [random(width), random(height), random(PI)];
    const [dx, dy] = [(cos(a) * LEN) / 2, (sin(a) * LEN) / 2];
    const crosses = floor((y - dy - GAP / 2) / GAP) !== floor((y + dy - GAP / 2) / GAP);
    needles += 1;
    crossings += crosses;
    stroke(crosses ? "#e0a92e" : "#2a9dbd");
    strokeWeight(2);
    line(x - dx, y - dy, x + dx, y + dy);
  }
  noStroke();
  fill("#131b30");
  rect(0, height - 34, 360, 34);
  fill("#eef1f8");
  text(`pi is about ${crossings ? nf((2 * needles) / crossings, 1, 4) : "?"} after ${needles.toLocaleString()} needles`, 14, height - 12);
}
