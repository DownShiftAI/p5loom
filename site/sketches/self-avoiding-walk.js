// Walk without ever stepping on your own path, and try to fill the grid. When stuck, step back and try another way.
const S = 40, COLS = 16, ROWS = 10;
let path, seen;

function setup() {
  createCanvas(640, 400);
  begin();
}

const ways = (x, y) => shuffle([[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < COLS && b < ROWS));

function begin() {
  path = [{ x: 0, y: 0, ways: ways(0, 0) }];
  seen = new Set(["0,0"]);
}

function draw() {
  for (let n = 0; n < 20 && path.length < COLS * ROWS; n++) {
    const last = path.at(-1);
    const next = last.ways.pop();
    if (!next) {
      if (path.length === 1) return begin();
      path.pop();
      seen.delete(`${last.x},${last.y}`);
    } else if (!seen.has(`${next}`)) {
      seen.add(`${next}`);
      path.push({ x: next[0], y: next[1], ways: ways(...next) });
    }
  }
  background("#131b30");
  translate(S / 2, S / 2);
  strokeWeight(6);
  stroke("#29334d");
  for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) point(x * S, y * S);
  strokeWeight(9);
  for (let i = 1; i < path.length; i++) {
    stroke(lerpColor(color("#6b8cf0"), color("#e0a92e"), i / (COLS * ROWS)));
    line(path[i - 1].x * S, path[i - 1].y * S, path[i].x * S, path[i].y * S);
  }
}

function mousePressed() {
  begin();
}
