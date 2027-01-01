// Each particle is pulled to the gold points, and pushed away when it gets too close. Click to add a point.
const points = [];
const dust = [];

function setup() {
  createCanvas(640, 400);
  background("#131b30");
  points.push(createVector(200, 200), createVector(430, 150), createVector(360, 310));
  for (let i = 0; i < 300; i++) dust.push({ at: createVector(random(width), random(height)), v: p5.Vector.random2D() });
}

function draw() {
  background(19, 27, 48, 12);
  stroke(107, 140, 240, 110);
  strokeWeight(1.5);
  for (const d of dust) {
    for (const a of points) {
      const pull = p5.Vector.sub(a, d.at);
      const far = pull.mag();
      const strength = (far < 30 ? -3 : 1) * (60 / constrain(far * far, 25, 2500));
      d.v.add(pull.setMag(strength * 0.35));
    }
    d.v.limit(5);
    const from = d.at.copy();
    d.at.add(d.v);
    line(from.x, from.y, d.at.x, d.at.y);
  }
  stroke("#e0a92e");
  strokeWeight(8);
  for (const a of points) point(a.x, a.y);
}

function mousePressed() {
  if (points.length > 8) points.shift();
  points.push(createVector(mouseX, mouseY));
}
