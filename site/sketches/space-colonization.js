// Leaves pull the nearest branch towards them. When a branch reaches a leaf, the leaf is used up.
let leaves, nodes;

function setup() {
  createCanvas(640, 400);
  plant();
}

function plant() {
  leaves = [];
  while (leaves.length < 700) {
    const at = createVector(random(width), random(20, height - 90));
    if (dist(at.x, at.y * 1.5, width / 2, 230) < 250) leaves.push(at);
  }
  nodes = [{ at: createVector(width / 2, height), way: createVector(0, -1), from: null }];
  while (nodes.at(-1).at.y > height - 110) nodes.push({ at: p5.Vector.add(nodes.at(-1).at, createVector(0, -5)), way: createVector(0, -1), from: nodes.at(-1) });
}

function draw() {
  background("#131b30");
  const pulled = new Map();
  leaves = leaves.filter((leaf) => {
    let nearest = null;
    let record = 120;
    for (const n of nodes) {
      const d = p5.Vector.dist(leaf, n.at);
      if (d < 10) return false;
      if (d < record) [nearest, record] = [n, d];
    }
    if (nearest) {
      const sum = pulled.get(nearest) ?? nearest.way.copy();
      pulled.set(nearest, sum.add(p5.Vector.sub(leaf, nearest.at).normalize()));
    }
    return true;
  });
  if (nodes.length < 2500) {
    for (const [n, way] of pulled) {
      way.normalize();
      nodes.push({ at: p5.Vector.add(n.at, p5.Vector.mult(way, 5)), way, from: n });
    }
  }
  noStroke();
  fill(47, 158, 108, 170);
  for (const leaf of leaves) circle(leaf.x, leaf.y, 4);
  nodes.forEach((n, i) => {
    if (!n.from) return;
    stroke("#c98a12");
    strokeWeight(map(i, 0, nodes.length, 6, 0.8));
    line(n.at.x, n.at.y, n.from.at.x, n.from.at.y);
  });
}

function mousePressed() {
  plant();
}
