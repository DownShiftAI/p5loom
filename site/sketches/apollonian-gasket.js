// Three circles that touch leave a gap. Descartes' theorem gives the one circle that fits it, and then the next gaps.
let found, queue;

function setup() {
  createCanvas(640, 400);
  background("#131b30");
  noFill();
  const R = 190;
  const r = R / 2;
  // b is the curvature, 1 / radius. The outer circle is negative because the others are inside it.
  found = [{ b: -1 / R, x: 0, y: 0 }, { b: 1 / r, x: -r, y: 0 }, { b: 1 / r, x: r, y: 0 }];
  queue = [[...found]];
  found.forEach(show);
}

function show(c) {
  const r = abs(1 / c.b);
  stroke(lerpColor(color("#e0a92e"), color("#6b8cf0"), constrain(map(log(r), 1, 5, 1, 0), 0, 1)));
  strokeWeight(r > 20 ? 2 : 1);
  circle(width / 2 + c.x, height / 2 + c.y, r * 2);
}

// Both circles that touch a, b and c. Complex numbers: the centre (x, y) is x + yi.
function touching(a, b, c) {
  const sum = a.b + b.b + c.b;
  const root = 2 * sqrt(abs(a.b * b.b + b.b * c.b + c.b * a.b));
  const z = [a, b, c].map((k) => [k.b * k.x, k.b * k.y]);
  const times = ([p, q], [s, t]) => [p * s - q * t, p * t + q * s];
  const inside = [times(z[0], z[1]), times(z[1], z[2]), times(z[2], z[0])].reduce((m, n) => [m[0] + n[0], m[1] + n[1]]);
  const len = sqrt(sqrt(inside[0] ** 2 + inside[1] ** 2));
  const turn = atan2(inside[1], inside[0]) / 2;
  const [rx, ry] = [2 * len * cos(turn), 2 * len * sin(turn)];
  const [sx, sy] = [z[0][0] + z[1][0] + z[2][0], z[0][1] + z[1][1] + z[2][1]];
  const list = [];
  for (const k of [sum + root, sum - root]) for (const s of [1, -1]) list.push({ b: k, x: (sx + s * rx) / k, y: (sy + s * ry) / k });
  return list;
}

const touch = (a, b) => {
  const d = dist(a.x, a.y, b.x, b.y);
  const [p, q] = [1 / a.b, 1 / b.b];
  return abs(d - abs(p + q)) < 0.3;
};

function draw() {
  for (let n = 0; n < 6 && queue.length; n++) {
    const three = queue.shift();
    for (const c of touching(...three)) {
      const r = 1 / c.b;
      if (!(r > 1.5 && r < 190) || !three.every((o) => touch(c, o))) continue;
      if (found.some((o) => dist(o.x, o.y, c.x, c.y) < 0.5 && abs(1 / o.b - r) < 0.5)) continue;
      found.push(c);
      show(c);
      queue.push([three[0], three[1], c], [three[1], three[2], c], [three[0], three[2], c]);
    }
  }
}
