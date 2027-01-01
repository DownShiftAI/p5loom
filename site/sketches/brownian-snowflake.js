// A speck drifts in and sticks when it touches the arm. One arm, mirrored and turned, is a whole snowflake.
let arm;

function setup() {
  createCanvas(640, 400);
  begin();
}

function begin() {
  arm = [];
}

function addSpeck() {
  let [x, y] = [185, 0];
  while (x > 1) {
    x -= 1;
    y = constrain(y + random(-3, 3), 0, x * tan(PI / 6));
    if (arm.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < 16)) break;
  }
  arm.push({ x, y });
  return x < 180;
}

function draw() {
  background("#131b30");
  let growing = true;
  for (let i = 0; i < 4 && growing; i++) growing = addSpeck();
  translate(width / 2, height / 2);
  noStroke();
  fill(238, 241, 248, 220);
  for (let k = 0; k < 6; k++) {
    rotate(PI / 3);
    for (const p of arm) {
      circle(p.x, p.y, 4);
      circle(p.x, -p.y, 4);
    }
  }
  if (!growing) begin();
}
