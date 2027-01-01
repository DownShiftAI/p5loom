// Hooke's law: a spring pulls back in proportion to its stretch. Tie many together and they make a rope. Drag it.
const beads = [];

function setup() {
  createCanvas(640, 400);
  for (let i = 0; i < 26; i++) beads.push({ at: createVector(320 + i * 11, 30 + i * 3), v: createVector() });
}

function draw() {
  background("#131b30");
  for (let k = 0; k < 6; k++) {
    for (let i = 1; i < beads.length; i++) {
      const [a, b] = [beads[i - 1], beads[i]];
      const pull = p5.Vector.sub(b.at, a.at);
      pull.setMag(0.25 * (pull.mag() - 9));
      a.v.add(pull);
      b.v.sub(pull);
    }
    beads.forEach((b, i) => {
      if (i === 0) return b.v.mult(0);
      b.v.add(0, 0.035).mult(0.994);
      b.at.add(b.v);
    });
    if (mouseIsPressed) {
      beads.at(-1).at.set(mouseX, mouseY);
      beads.at(-1).v.mult(0);
    }
  }
  noFill();
  stroke("#2a9dbd");
  strokeWeight(5);
  beginShape();
  for (const b of [beads[0], ...beads, beads.at(-1)]) curveVertex(b.at.x, b.at.y);
  endShape();
  noStroke();
  fill("#e0a92e");
  circle(beads.at(-1).at.x, beads.at(-1).at.y, 34);
}
