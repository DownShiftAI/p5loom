// Four simple moves, chosen by chance, draw a fern. Most of the time the third one runs, which makes the fronds.
let x = 0, y = 0;

function setup() {
  createCanvas(640, 400);
  background("#131b30");
}

function draw() {
  stroke(47, 158, 108, 170);
  strokeWeight(1);
  for (let i = 0; i < 400; i++) {
    const r = random();
    if (r < 0.01) [x, y] = [0, 0.16 * y];
    else if (r < 0.08) [x, y] = [0.2 * x - 0.26 * y, 0.23 * x + 0.22 * y + 1.6];
    else if (r < 0.15) [x, y] = [-0.15 * x + 0.28 * y, 0.26 * x + 0.24 * y + 0.44];
    else [x, y] = [0.85 * x + 0.04 * y, -0.04 * x + 0.85 * y + 1.6];
    // The fern is lying down, so that it fills a wide picture.
    point(map(y, 0, 10, 20, width - 20), map(x, -2.7, 2.7, 30, height - 30));
  }
}
