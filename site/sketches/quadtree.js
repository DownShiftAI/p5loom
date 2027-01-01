// Too many dots in a box? Split it in four. To find the dots near you, most boxes can then be skipped.
let dots;

function setup() {
  createCanvas(640, 400);
  dots = Array.from({ length: 500 }, () => ({ x: randomGaussian(320, 130), y: randomGaussian(200, 80), vx: random(-0.6, 0.6), vy: random(-0.6, 0.6) }));
}

function build(box, inside) {
  const node = { ...box, dots: inside };
  if (inside.length <= 4 || box.w < 6) return node;
  const [w, h] = [box.w / 2, box.h / 2];
  node.parts = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => {
    const part = { x: box.x + i * w, y: box.y + j * h, w, h };
    return build(part, inside.filter((d) => d.x >= part.x && d.x < part.x + w && d.y >= part.y && d.y < part.y + h));
  });
  return node;
}

function search(node, area, found) {
  found.looked += 1;
  if (node.x > area.x + area.w || node.x + node.w < area.x || node.y > area.y + area.h || node.y + node.h < area.y) return found;
  if (node.parts) node.parts.forEach((p) => search(p, area, found));
  else for (const d of node.dots) {
    found.checked += 1;
    if (d.x > area.x && d.x < area.x + area.w && d.y > area.y && d.y < area.y + area.h) found.dots.push(d);
  }
  return found;
}

function draw() {
  background("#131b30");
  for (const d of dots) {
    d.x = (d.x + d.vx + width) % width;
    d.y = (d.y + d.vy + height) % height;
  }
  const tree = build({ x: 0, y: 0, w: width, h: height }, dots);
  noFill();
  stroke("#29334d");
  (function outline(n) {
    rect(n.x, n.y, n.w, n.h);
    n.parts?.forEach(outline);
  })(tree);
  const [mx, my] = mouseX || mouseY ? [mouseX, mouseY] : [320 + 150 * cos(frameCount * 0.01), 200 + 80 * sin(frameCount * 0.013)];
  const area = { x: mx - 60, y: my - 45, w: 120, h: 90 };
  const found = search(tree, area, { dots: [], looked: 0, checked: 0 });
  stroke("#e0a92e");
  rect(area.x, area.y, area.w, area.h);
  strokeWeight(4);
  stroke("#6b8cf0");
  for (const d of dots) point(d.x, d.y);
  stroke("#e0a92e");
  for (const d of found.dots) point(d.x, d.y);
  strokeWeight(1);
  noStroke();
  fill("#eef1f8");
  text(`Found ${found.dots.length} by checking ${found.checked} of ${dots.length} dots`, 14, 24);
}
