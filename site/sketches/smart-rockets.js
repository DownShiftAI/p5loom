// Evolution. Each rocket carries a list of pushes, its genes. Those that get nearest the target have more children.
const LIFE = 220;
let rockets, step = 0, generation = 1, best = 0;
const target = { x: 320, y: 45 };
const wall = { x: 230, y: 190, w: 180, h: 12 };

const randomGenes = () => Array.from({ length: LIFE }, () => p5.Vector.random2D().mult(0.2));
const newRocket = (genes) => ({ genes, at: createVector(width / 2, height - 10), v: createVector(), state: "flying", nearest: Infinity });

function setup() {
  createCanvas(640, 400);
  rockets = Array.from({ length: 60 }, () => newRocket(randomGenes()));
}

function draw() {
  for (let i = 0; i < 2; i++) advance();
  background("#131b30");
  noStroke();
  fill("#a3aec4");
  rect(wall.x, wall.y, wall.w, wall.h);
  fill("#e0a92e");
  circle(target.x, target.y, 26);
  for (const r of rockets) {
    push();
    translate(r.at.x, r.at.y);
    rotate(r.v.heading());
    fill(r.state === "crashed" ? "#dd5566" : r.state === "landed" ? "#2f9e6c" : "#6b8cf0");
    rect(-10, -2, 20, 4);
    pop();
  }
  fill("#a3aec4");
  text(`Generation ${generation}. Reached the target last time: ${best} of ${rockets.length}`, 14, height - 14);
}

function advance() {
  for (const r of rockets) {
    if (r.state !== "flying") continue;
    r.v.add(r.genes[step]).limit(4);
    r.at.add(r.v);
    const { x, y } = r.at;
    r.nearest = min(r.nearest, dist(x, y, target.x, target.y));
    if (dist(x, y, target.x, target.y) < 15) r.state = "landed";
    else if (x < 0 || x > width || y < 0 || y > height || (x > wall.x && x < wall.x + wall.w && y > wall.y && y < wall.y + wall.h)) r.state = "crashed";
  }
  step += 1;
  if (step < LIFE) return;
  best = rockets.filter((r) => r.state === "landed").length;
  const pool = rockets.map((r) => {
    return { r, score: (1 / max(10, r.nearest)) ** 4 * (r.state === "crashed" ? 0.3 : 1) };
  });
  const total = pool.reduce((sum, p) => sum + p.score, 0);
  const choose = () => {
    let left = random(total);
    return pool.find((p) => (left -= p.score) <= 0)?.r ?? rockets[0];
  };
  rockets = rockets.map(() => {
    const [a, b, cut] = [choose(), choose(), floor(random(LIFE))];
    return newRocket(a.genes.map((g, i) => (random() < 0.01 ? p5.Vector.random2D().mult(0.2) : i < cut ? g : b.genes[i])));
  });
  step = 0;
  generation += 1;
}
