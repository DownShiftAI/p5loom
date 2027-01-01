// The old DVD screen saver. It changes colour at every wall. Will it ever hit the corner exactly?
const TONES = ["#6b8cf0", "#e0a92e", "#2a9dbd", "#dd5566", "#b070d6", "#2f9e6c"];
const logo = { x: 80, y: 60, w: 110, h: 54, vx: 2.6, vy: 2.1, tone: 0, corners: 0 };

function setup() {
  createCanvas(640, 400);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
}

function draw() {
  background("#131b30");
  logo.x += logo.vx;
  logo.y += logo.vy;
  const side = logo.x <= 0 || logo.x + logo.w >= width;
  const edge = logo.y <= 0 || logo.y + logo.h >= height;
  if (side) logo.vx *= -1;
  if (edge) logo.vy *= -1;
  if (side || edge) logo.tone = (logo.tone + 1) % TONES.length;
  if (side && edge) logo.corners += 1;
  noStroke();
  fill(TONES[logo.tone]);
  ellipse(logo.x + logo.w / 2, logo.y + logo.h / 2, logo.w, logo.h);
  fill("#131b30");
  textSize(22);
  text("p5loom", logo.x + logo.w / 2, logo.y + logo.h / 2);
  fill("#a3aec4");
  textSize(12);
  text(`Corners hit: ${logo.corners}`, width / 2, height - 16);
}
