// A* searches towards the goal. It tries first the cell with the least (steps so far + distance left).
const S = 20;
let cells, open, goal, path, done;

function setup() {
  createCanvas(640, 400);
  noStroke();
  begin();
}

function begin() {
  cells = Array.from({ length: (width * height) / S / S }, (_, i) => ({ x: i % (width / S), y: floor((i * S) / width), wall: random() < 0.3, g: Infinity, state: "" }));
  goal = cells.at(-1);
  const start = cells[0];
  start.wall = goal.wall = false;
  start.g = 0;
  open = [start];
  path = [start];
  done = false;
}

const left = (c) => dist(c.x, c.y, goal.x, goal.y);

function draw() {
  background("#131b30");
  if (!done && open.length) {
    open.sort((a, b) => a.g + left(a) - b.g - left(b));
    const at = open.shift();
    at.state = "closed";
    path = [];
    for (let c = at; c; c = c.from) path.push(c);
    if (at === goal) done = true;
    for (const c of cells) {
      const far = dist(c.x, c.y, at.x, at.y);
      if (c.wall || c.state === "closed" || far === 0 || far > 1.5 || at.g + far >= c.g) continue;
      Object.assign(c, { g: at.g + far, from: at });
      if (!open.includes(c)) open.push(c);
      c.state = "open";
    }
  }
  for (const c of cells) {
    fill(c.wall ? "#a3aec4" : c.state === "closed" ? "#29334d" : c.state === "open" ? "#2f9e6c" : "#131b30");
    if (c.wall) circle((c.x + 0.5) * S, (c.y + 0.5) * S, S * 0.6);
    else if (c.state) rect(c.x * S + 1, c.y * S + 1, S - 2, S - 2);
  }
  noFill();
  stroke("#e0a92e");
  strokeWeight(5);
  beginShape();
  for (const c of path) vertex((c.x + 0.5) * S, (c.y + 0.5) * S);
  endShape();
  noStroke();
  fill("#eef1f8");
  if (!done && !open.length) text("No way through. Click for a new map.", 250, 205);
}

function mousePressed() {
  begin();
}
