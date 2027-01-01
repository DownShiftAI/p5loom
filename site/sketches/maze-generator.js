// Walk to a random neighbour you have not visited and knock down the wall between. Stuck? Go back until you are not.
const S = 20;
let cols, rows, seen, path;

function setup() {
  createCanvas(640, 400);
  [cols, rows] = [width / S, height / S];
  begin();
}

function begin() {
  background("#6b8cf0");
  seen = new Set(["0,0"]);
  path = [[0, 0]];
  carve(0, 0, 0, 0);
}

function carve(x1, y1, x2, y2) {
  noStroke();
  fill("#131b30");
  rect(min(x1, x2) * S + 2, min(y1, y2) * S + 2, abs(x2 - x1) * S + S - 4, abs(y2 - y1) * S + S - 4);
}

function draw() {
  for (let i = 0; i < 3 && path.length; i++) {
    const [x, y] = path.at(-1);
    const ways = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < rows && !seen.has(`${a},${b}`));
    carve(x, y, x, y);
    if (!ways.length) {
      path.pop();
      continue;
    }
    const [a, b] = random(ways);
    seen.add(`${a},${b}`);
    carve(x, y, a, b);
    path.push([a, b]);
  }
  if (!path.length) return;
  const [x, y] = path.at(-1);
  fill("#e0a92e");
  circle((x + 0.5) * S, (y + 0.5) * S, S * 0.5);
}

function mousePressed() {
  begin();
}
