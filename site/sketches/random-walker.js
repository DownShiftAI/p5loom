// One dot, one random step at a time. Now and then it takes a long jump: that is called a Levy flight.
let at, levy;

function setup() {
  createCanvas(640, 400);
  background("#131b30");
  at = createVector(width / 2, height / 2);
  levy = createCheckbox(" Long jumps", true);
}

function draw() {
  for (let i = 0; i < 12; i++) {
    const step = p5.Vector.random2D().mult(levy.checked() && random() < 0.008 ? random(30, 110) : 3);
    const next = p5.Vector.add(at, step);
    if (next.x < 0 || next.y < 0 || next.x > width || next.y > height) continue;
    stroke(step.mag() > 10 ? "#dd5566" : "#2a9dbd");
    strokeWeight(step.mag() > 10 ? 0.7 : 1.4);
    line(at.x, at.y, next.x, next.y);
    at = next;
  }
}

function mousePressed() {
  background("#131b30");
}
