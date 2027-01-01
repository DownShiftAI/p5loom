// Light goes at one speed, so gravity can only bend it. Rays that pass too close never leave.
const HOLE = { x: 210, y: 200, r: 36 };
let rays, gravity;

function setup() {
  createCanvas(640, 400);
  gravity = createSlider(0, 100, 50, 1).parent(createElement("label", "Mass"));
  gravity.input(start);
  start();
}

function start() {
  rays = [];
  for (let y = 8; y < height; y += 10) rays.push({ path: [[width, y]], x: width, y, angle: PI, stopped: false });
}

function draw() {
  const r = HOLE.r * (gravity.value() / 50);
  background("#131b30");
  for (let s = 0; s < 3; s++) {
    for (const ray of rays) {
      if (ray.stopped) continue;
      const [dx, dy] = [HOLE.x - ray.x, HOLE.y - ray.y];
      const d = sqrt(dx * dx + dy * dy);
      let turn = atan2(dy, dx) - ray.angle;
      turn = atan2(sin(turn), cos(turn));
      ray.angle += ((1.5 * r * sin(turn) ** 3) / (d * d)) * 3; // what general relativity gives for light
      ray.x += cos(ray.angle) * 3;
      ray.y += sin(ray.angle) * 3;
      ray.path.push([ray.x, ray.y]);
      if (d < r + 3 || ray.path.length > 600) ray.stopped = true;
    }
  }
  noFill();
  strokeWeight(1.5);
  for (const ray of rays) {
    stroke("#e0a92e");
    beginShape();
    for (const [x, y] of ray.path) vertex(x, y);
    endShape();
  }
  stroke("#6b8cf0");
  fill(0);
  circle(HOLE.x, HOLE.y, r * 2);
  if (rays.every((ray) => ray.stopped || ray.x < -50 || ray.x > width + 50 || ray.y < -50 || ray.y > height + 50) && frameCount % 240 === 0) start();
}
