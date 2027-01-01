// Eight points, turned and then flattened. Leave out the depth and a cube becomes a drawing of a cube.
let eye;

function setup() {
  createCanvas(640, 400);
  eye = createSlider(1.6, 8, 2.6, 0.1).parent(createElement("label", "Distance of the eye"));
}

const corners = Array.from({ length: 8 }, (_, i) => [i & 1, i & 2, i & 4].map((b) => (b ? 1 : -1)));

const turn = (p, i, j, a) => {
  const q = [...p];
  q[i] = p[i] * Math.cos(a) - p[j] * Math.sin(a);
  q[j] = p[i] * Math.sin(a) + p[j] * Math.cos(a);
  return q;
};

function draw() {
  background("#131b30");
  translate(width / 2, height / 2);
  const a = frameCount * 0.012;
  const size = 62 * eye.value();
  const flat = corners.map((c) => {
    const [x, y, z] = turn(turn(c, 0, 2, a), 1, 2, a * 0.7);
    const near = size / (eye.value() - z * 0.8);
    return [x * near, y * near, z];
  });
  for (let i = 0; i < 8; i++) {
    for (const bit of [1, 2, 4]) {
      if (i & bit) continue;
      const [p, q] = [flat[i], flat[i | bit]];
      stroke(lerpColor(color("#3a4666"), color("#6b8cf0"), (p[2] + q[2] + 2.5) / 5));
      strokeWeight(3);
      line(p[0], p[1], q[0], q[1]);
    }
  }
  stroke("#e0a92e");
  for (const [x, y, z] of flat) {
    strokeWeight(10 + 4 * z);
    point(x, y);
  }
}
