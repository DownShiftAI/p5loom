// Draw with the pointer. The line is repeated in six turns and a mirror, as in a snowflake.
let parts;

function setup() {
  createCanvas(640, 400);
  background("#131b30");
  colorMode(HSB, 360, 100, 100, 100);
  parts = createSlider(3, 16, 6, 1).parent(createElement("label", "Parts"));
}

function strokeAll(x1, y1, x2, y2) {
  translate(width / 2, height / 2);
  stroke(frameCount % 360, 55, 95, 75);
  strokeWeight(2.5);
  for (let k = 0; k < parts.value(); k++) {
    rotate(TWO_PI / parts.value());
    line(x1, y1, x2, y2);
    line(x1, -y1, x2, -y2);
  }
}

const wander = (t) => [330 * noise(t) * cos(3 * noise(t + 50)), 330 * noise(t + 100) * sin(3 * noise(t + 50))];

function draw() {
  if (mouseIsPressed) strokeAll(pmouseX - width / 2, pmouseY - height / 2, mouseX - width / 2, mouseY - height / 2);
  else if (frameCount < 900) strokeAll(...wander(frameCount * 0.02), ...wander((frameCount + 1) * 0.02));
}

function keyPressed() {
  if (key === " ") background("#131b30");
  return key !== " ";
}
