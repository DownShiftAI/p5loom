// Start with one toothpick. At each free end, put another across it. Order and chaos take turns.
const LEN = 13;
let picks;

function setup() {
  createCanvas(640, 400);
  frameRate(8);
  begin();
}

function begin() {
  picks = [{ x: 0, y: 0, across: false, fresh: true }];
}

const ends = (p) => (p.across ? [[p.x - 1, p.y], [p.x + 1, p.y]] : [[p.x, p.y - 1], [p.x, p.y + 1]]);

function draw() {
  background("#131b30");
  translate(width / 2, height / 2);
  const size = LEN / max(1, picks.length / 900) ** 0.35;
  strokeWeight(1.6);
  for (const p of picks) {
    stroke(p.fresh ? "#e0a92e" : "#6b8cf0");
    const [[x1, y1], [x2, y2]] = ends(p);
    line(x1 * size, y1 * size, x2 * size, y2 * size);
  }
  // An end is free when no other toothpick touches it, at an end or in the middle.
  const used = new Map();
  for (const p of picks) for (const [x, y] of [...ends(p), [p.x, p.y]]) used.set(`${x},${y}`, (used.get(`${x},${y}`) ?? 0) + 1);
  const next = picks.filter((p) => p.fresh).flatMap((p) => ends(p).filter(([x, y]) => used.get(`${x},${y}`) === 1).map(([x, y]) => ({ x, y, across: !p.across, fresh: true })));
  for (const p of picks) p.fresh = false;
  picks.push(...next);
  if (picks.length > 4200) begin();
}
