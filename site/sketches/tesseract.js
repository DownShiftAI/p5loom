// A cube has 8 corners; its cousin in four dimensions has 16. Turn it in 4D, flatten to 3D, then to the screen.
function setup() {
  createCanvas(640, 400);
}

const corners = Array.from({ length: 16 }, (_, i) => [1, 2, 4, 8].map((b) => (i & b ? 1 : -1)));

const turn = (p, i, j, a) => {
  const q = [...p];
  q[i] = p[i] * Math.cos(a) - p[j] * Math.sin(a);
  q[j] = p[i] * Math.sin(a) + p[j] * Math.cos(a);
  return q;
};

function draw() {
  background("#131b30");
  translate(width / 2, height / 2);
  const a = frameCount * 0.01;
  const flat = corners.map((c) => {
    let [x, y, z, w] = turn(turn(c, 2, 3, a), 0, 3, a * 0.6);
    const four = 1 / (2.4 - w * 0.7); // from 4D to 3D: what is far in w is small
    [x, y, z] = turn(turn([x * four, y * four, z * four], 0, 2, 0.5), 1, 2, 0.4);
    const three = 560 / (3.2 - z);
    return [x * three, y * three, w];
  });
  for (let i = 0; i < 16; i++) {
    for (const bit of [1, 2, 4, 8]) {
      if (i & bit) continue;
      stroke(bit === 8 ? "#b070d6" : "#6b8cf0");
      strokeWeight(1.8);
      line(flat[i][0], flat[i][1], flat[i | bit][0], flat[i | bit][1]);
    }
  }
  stroke("#e0a92e");
  for (const [x, y, w] of flat) {
    strokeWeight(9 + 3 * w);
    point(x, y);
  }
}
