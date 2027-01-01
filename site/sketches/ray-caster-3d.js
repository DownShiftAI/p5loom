// The same rays, one for each column of the screen. Near walls are drawn tall. Turn with left and right, walk with up and down.
const MAP = ["111111111111", "100000100001", "101100101101", "100100000001", "100111011101", "100000010001", "101010000101", "111111111111"];
const me = { x: 9.5, y: 3.5, a: 2.95 };
const TONES = ["#6b8cf0", "#2a9dbd"];

function setup() {
  createCanvas(640, 400);
  noStroke();
}

const solid = (x, y) => MAP[floor(y)]?.[floor(x)] !== "0";

function walk(step) {
  const [x, y] = [me.x + cos(me.a) * step, me.y + sin(me.a) * step];
  if (!solid(x, me.y)) me.x = x;
  if (!solid(me.x, y)) me.y = y;
}

function draw() {
  const keys = [LEFT_ARROW, RIGHT_ARROW, UP_ARROW, DOWN_ARROW].map((k) => keyIsDown(k));
  if (keys[0]) me.a -= 0.04;
  if (keys[1]) me.a += 0.04;
  if (keys[2]) walk(0.045);
  if (keys[3]) walk(-0.045);
  if (!keys.some(Boolean)) me.a += 0.002;
  background("#131b30");
  fill("#1b2541");
  rect(0, height / 2, width, height / 2);
  for (let i = 0; i < 320; i++) {
    const a = me.a + atan((i - 160) / 260);
    let far = 0;
    while (far < 14 && !solid(me.x + cos(a) * far, me.y + sin(a) * far)) far += 0.015;
    const [hx, hy] = [me.x + cos(a) * far, me.y + sin(a) * far];
    const face = abs(hx - round(hx)) < abs(hy - round(hy)) ? 0 : 1;
    const tall = min(height * 2, 330 / (far * cos(a - me.a))); // cos removes the fish-eye bend
    fill(lerpColor(color(TONES[face]), color("#131b30"), min(0.85, far / 8)));
    rect(i * 2, height / 2 - tall / 2, 2.5, tall);
  }
  MAP.forEach((row, y) => [...row].forEach((c, x) => {
    fill(c === "1" ? "#a3aec4" : "#29334d");
    rect(12 + x * 7, 12 + y * 7, 6, 6);
  }));
  fill("#e0a92e");
  circle(12 + me.x * 7, 12 + me.y * 7, 6);
}

function keyPressed() {
  return ![LEFT_ARROW, RIGHT_ARROW, UP_ARROW, DOWN_ARROW].includes(keyCode); // the page must not scroll
}
