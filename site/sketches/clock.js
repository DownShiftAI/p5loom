// Three arcs, one each for seconds, minutes and hours. Each one is the time turned into an angle.
function setup() {
  createCanvas(640, 400);
  strokeCap(ROUND);
  textAlign(CENTER, CENTER);
}

function draw() {
  background("#131b30");
  const now = new Date();
  const s = now.getSeconds() + now.getMilliseconds() / 1000;
  const m = now.getMinutes() + s / 60;
  const h = (now.getHours() % 12) + m / 60;
  push();
  translate(width / 2, height / 2);
  rotate(-HALF_PI);
  noFill();
  for (const [part, size, tone] of [[s / 60, 340, "#dd5566"], [m / 60, 296, "#6b8cf0"], [h / 12, 252, "#e0a92e"]]) {
    strokeWeight(14);
    stroke("#1b2541");
    circle(0, 0, size);
    stroke(tone);
    arc(0, 0, size, size, 0, max(0.001, part * TWO_PI));
    strokeWeight(5);
    push();
    rotate(part * TWO_PI);
    line(0, 0, size * 0.28, 0);
    pop();
  }
  pop();
  noStroke();
  fill("#a3aec4");
  textSize(14);
  text(now.toLocaleTimeString(), width / 2, height - 12);
}
