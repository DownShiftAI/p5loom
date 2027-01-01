// Each square is as long as the two before it: 1, 1, 2, 3, 5, 8... A quarter circle in each makes a spiral.
function setup() {
  createCanvas(640, 400);
}

const squares = [{ x: 0, y: 0, s: 1 }];
for (let i = 1, [a, b] = [1, 1]; i < 11; i++) {
  const all = squares.slice();
  const [x1, y1] = [Math.min(...all.map((q) => q.x)), Math.min(...all.map((q) => q.y))];
  const [x2, y2] = [Math.max(...all.map((q) => q.x + q.s)), Math.max(...all.map((q) => q.y + q.s))];
  squares.push([{ x: x2, y: y2 - a }, { x: x2 - a, y: y1 - a }, { x: x1 - a, y: y1 }, { x: x1, y: y2 }][(i - 1) % 4]);
  squares[i].s = a;
  [a, b] = [b, a + b];
}

function draw() {
  background("#131b30");
  const shown = min(squares.length, 1 + (frameCount % 620) / 45);
  const now = squares.slice(0, ceil(shown));
  const [x1, y1] = [min(now.map((q) => q.x)), min(now.map((q) => q.y))];
  const [x2, y2] = [max(now.map((q) => q.x + q.s)), max(now.map((q) => q.y + q.s))];
  const size = min(600 / (x2 - x1), 360 / (y2 - y1));
  translate(width / 2 - ((x1 + x2) / 2) * size, height / 2 - ((y1 + y2) / 2) * size);
  textAlign(CENTER, CENTER);
  now.forEach(({ x, y, s }, i) => {
    stroke("#3a4666");
    strokeWeight(1.5);
    fill(i % 2 ? "#1b2541" : "#131b30");
    square(x * size, y * size, s * size);
    noStroke();
    fill("#a3aec4");
    if (s * size > 26) text(s, (x + s / 2) * size, (y + s / 2) * size);
    // The centre of each arc is the corner nearest the squares before it.
    const k = (i + 3) % 4;
    const [cx, cy] = [[x, y], [x, y + s], [x + s, y + s], [x + s, y]][k];
    const start = [0, -HALF_PI, PI, HALF_PI][k];
    const part = i === now.length - 1 && shown < squares.length ? shown % 1 || 1 : 1;
    noFill();
    stroke("#e0a92e");
    strokeWeight(4);
    arc(cx * size, cy * size, 2 * s * size, 2 * s * size, start + HALF_PI * (1 - part), start + HALF_PI);
  });
}
