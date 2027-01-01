// A branch draws itself, then draws two smaller branches at its end. Everything else follows from that one rule.
let angle;

function setup() {
  createCanvas(640, 400);
  angle = createSlider(0, 180, 28, 1).parent(createElement("label", "Angle"));
}

function draw() {
  background("#131b30");
  translate(width / 2, height);
  branch(105);
}

function branch(len) {
  stroke(len < 14 ? "#2f9e6c" : "#c98a12");
  strokeWeight(len / 16 + 0.5);
  line(0, 0, 0, -len);
  if (len < 6) return;
  const sway = sin(frameCount * 0.02 + len) * 0.02;
  for (const side of [-1, 1]) {
    push();
    translate(0, -len);
    rotate(side * radians(angle.value()) + sway);
    branch(len * 0.7);
    pop();
  }
}
