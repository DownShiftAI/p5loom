// Near drops are longer, thicker and faster than far ones. That is all the eye needs to see depth.
const drops = [];

function setup() {
  createCanvas(640, 400);
  for (let i = 0; i < 350; i++) drops.push({ x: random(width), y: random(-height, height), near: random() });
}

function draw() {
  background("#1d1733");
  for (const d of drops) {
    d.y += 4 + 12 * d.near;
    if (d.y > height) Object.assign(d, { x: random(width), y: random(-120, 0) });
    stroke(176, 112, 214, 90 + 165 * d.near);
    strokeWeight(0.6 + 2 * d.near);
    line(d.x, d.y, d.x, d.y + 8 + 16 * d.near);
  }
}
