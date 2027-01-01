// Galton's board. Each ball goes left or right at every peg. Many balls together make the bell curve.
const ROWS = 12;
const bins = new Array(ROWS + 1).fill(0);
const balls = [];

function setup() {
  createCanvas(640, 400);
}

const pegX = (row, i) => width / 2 + (i - row / 2) * 34;
const pegY = (row) => 24 + row * 16;

function draw() {
  background("#131b30");
  noStroke();
  fill("#a3aec4");
  for (let r = 0; r < ROWS; r++) for (let i = 0; i <= r; i++) circle(pegX(r, i), pegY(r), 4);
  if (frameCount % 3 === 0) balls.push({ row: 0, i: 0, t: 0, go: random() < 0.5 ? 0 : 1 });
  fill("#e0a92e");
  for (let k = balls.length - 1; k >= 0; k--) {
    const b = balls[k];
    b.t += 0.2;
    if (b.t >= 1) {
      b.i += b.go;
      b.row += 1;
      b.t = 0;
      b.go = random() < 0.5 ? 0 : 1;
      if (b.row === ROWS) {
        bins[b.i] += 1;
        balls.splice(k, 1);
        continue;
      }
    }
    circle(lerp(pegX(b.row, b.i), pegX(b.row + 1, b.i + b.go), b.t), lerp(pegY(b.row), pegY(b.row + 1), b.t) - 8 * sin(PI * b.t) - 5, 8);
  }
  const tall = max(20, ...bins);
  bins.forEach((n, i) => {
    fill("#6b8cf0");
    const h = (n / tall) * 160;
    rect(pegX(ROWS, i) - 14, height - 12 - h, 28, h);
  });
  fill("#a3aec4");
  text(`${bins.reduce((a, b) => a + b)} balls`, 14, 24);
}
