// Diffusion-limited aggregation. Wandering dots freeze to whatever they touch, and coral grows.
let tree, grid;
const R = 3;

function setup() {
  createCanvas(640, 400);
  background("#131b30");
  tree = [];
  grid = new Set();
  add(width / 2, height / 2);
}

const cell = (x, y) => `${floor(x / 6)},${floor(y / 6)}`;

function add(x, y) {
  tree.push({ x, y });
  grid.add(cell(x, y));
  noStroke();
  fill(lerpColor(color("#e0a92e"), color("#dd5566"), min(1, dist(x, y, width / 2, height / 2) / 190)));
  circle(x, y, R * 2);
}

function draw() {
  const reach = min(190, 30 + max(...tree.slice(-40).map((p) => dist(p.x, p.y, width / 2, height / 2))));
  for (let n = 0; n < 90 && tree.length < 3000 && reach < 190; n++) {
    const from = p5.Vector.random2D().mult(reach).add(width / 2, height / 2);
    let [x, y] = [from.x, from.y];
    for (let k = 0; k < 1500; k++) {
      x += random(-5, 5);
      y += random(-5, 5);
      if (dist(x, y, width / 2, height / 2) > reach + 30) break;
      let near = false;
      for (const dx of [-6, 0, 6]) for (const dy of [-6, 0, 6]) near ||= grid.has(cell(x + dx, y + dy));
      if (near) {
        add(x, y);
        break;
      }
    }
  }
}
