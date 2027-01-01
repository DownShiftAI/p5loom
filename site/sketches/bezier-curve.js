// A Bezier curve is a line between points that move along lines. Drag the four dots to bend it.
let dots, held = null;

function setup() {
  createCanvas(640, 400);
  dots = [createVector(70, 320), createVector(170, 60), createVector(450, 50), createVector(570, 330)];
}

function draw() {
  background("#131b30");
  const t = (1 - cos(frameCount * 0.02)) / 2;
  noFill();
  stroke("#e0a92e");
  strokeWeight(4);
  beginShape();
  for (let k = 0; k <= 60; k++) {
    const p = level(dots, k / 60).at(-1)[0];
    vertex(p.x, p.y);
  }
  endShape();
  const TONES = ["#3a4666", "#6b8cf0", "#b070d6", "#dd5566"];
  level(dots, t).forEach((list, i) => {
    stroke(TONES[i]);
    strokeWeight(1.5);
    for (let k = 1; k < list.length; k++) line(list[k - 1].x, list[k - 1].y, list[k].x, list[k].y);
    strokeWeight(i === 3 ? 16 : i === 0 ? 14 : 7);
    for (const p of list) point(p.x, p.y);
  });
}

// From four points to three, to two, to one: de Casteljau's method.
function level(points, t) {
  const all = [points];
  while (all.at(-1).length > 1) all.push(all.at(-1).slice(1).map((p, i) => p5.Vector.lerp(all.at(-1)[i], p, t)));
  return all;
}

function mousePressed() {
  held = dots.find((d) => dist(mouseX, mouseY, d.x, d.y) < 24) ?? null;
}

function mouseDragged() {
  held?.set(constrain(mouseX, 0, width), constrain(mouseY, 0, height));
}

function mouseReleased() {
  held = null;
}
