// Cut a cube into 27 and remove the middles. The corners are turned and flattened by hand: no 3D engine is used.
let boxes, turn = 0.5;

function setup() {
  createCanvas(640, 400);
  strokeJoin(ROUND);
  begin();
}

function begin() {
  boxes = [{ x: 0, y: 0, z: 0, s: 210 }];
  cut();
  cut();
}

function cut() {
  boxes = boxes.flatMap(({ x, y, z, s }) => {
    const parts = [];
    for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const k of [-1, 0, 1]) {
      if (abs(i) + abs(j) + abs(k) > 1) parts.push({ x: x + (i * s) / 3, y: y + (j * s) / 3, z: z + (k * s) / 3, s: s / 3 });
    }
    return parts;
  });
}

const spin = ([x, y, z]) => {
  const [c, s] = [cos(turn), sin(turn)];
  const [x1, z1] = [x * c - z * s, x * s + z * c];
  return [x1, y * 0.86 + z1 * 0.5, z1 * 0.86 - y * 0.5]; // tilt by 30 degrees
};

const FACES = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]];
const TONES = ["#6b8cf0", "#c98a12", "#2a9dbd"];

function draw() {
  background("#131b30");
  translate(width / 2, height / 2);
  turn += 0.008;
  stroke("#131b30");
  strokeWeight(0.6);
  // Painter's rule: draw the far cubes first.
  const sorted = boxes.map((b) => ({ ...b, far: spin([b.x, b.y, b.z])[2] })).sort((a, b) => a.far - b.far);
  for (const b of sorted) {
    FACES.forEach(([n, u, v], f) => {
      const side = spin(n)[2] > 0 ? 1 : -1;
      fill(TONES[f]);
      const h = b.s / 2;
      const p = (a, c) => spin([0, 1, 2].map((i) => [b.x, b.y, b.z][i] + h * (side * n[i] + a * u[i] + c * v[i]))).slice(0, 2);
      quad(...p(-1, -1), ...p(1, -1), ...p(1, 1), ...p(-1, 1));
    });
  }
}

function mousePressed() {
  if (boxes.length === 400) boxes = [{ x: 0, y: 0, z: 0, s: 210 }];
  else cut();
}
