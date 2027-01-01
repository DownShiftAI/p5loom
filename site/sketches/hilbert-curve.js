// One line that visits every cell of a square. Close together on the line means close together in the square.
let order = 6, points, drawn = 0;

function setup() {
  createCanvas(640, 400);
  colorMode(HSB, 360, 100, 100);
  build();
}

function build() {
  const side = 2 ** order;
  const cell = 380 / side;
  points = Array.from({ length: side * side }, (_, i) => {
    let [x, y, t] = [0, 0, i];
    for (let s = 1; s < side; s *= 2) {
      const rx = 1 & (t / 2);
      const ry = 1 & (t ^ rx);
      if (ry === 0) {
        if (rx === 1) [x, y] = [s - 1 - x, s - 1 - y];
        [x, y] = [y, x];
      }
      x += s * rx;
      y += s * ry;
      t = floor(t / 4);
    }
    return [130 + (x + 0.5) * cell, 10 + (y + 0.5) * cell];
  });
  drawn = 1;
  background("#131b30");
}

function draw() {
  strokeWeight(order < 6 ? 3 : 2);
  const until = min(points.length, drawn + max(1, points.length / 400));
  for (; drawn < until; drawn++) {
    stroke((drawn / points.length) * 360, 55, 92);
    line(...points[floor(drawn) - 1], ...points[floor(drawn)]);
  }
}

function mousePressed() {
  order = (order % 7) + 1;
  build();
}
