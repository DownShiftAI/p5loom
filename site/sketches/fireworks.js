// A rocket is one particle with upward speed. When gravity has used that speed up, it becomes many particles.
const sparks = [];
const TONES = ["#6b8cf0", "#e0a92e", "#2a9dbd", "#dd5566", "#b070d6", "#2f9e6c"];

function setup() {
  createCanvas(640, 400);
  background("#131b30");
  launch(width / 2);
}

const launch = (x) => sparks.push({ x, y: height, vx: random(-0.5, 0.5), vy: random(-9, -6.5), life: 1, tone: random(TONES), rocket: true });

function draw() {
  background(19, 27, 48, 50);
  if (random() < 0.035) launch(random(60, width - 60));
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i];
    s.vy += 0.1;
    s.x += s.vx;
    s.y += s.vy;
    if (!s.rocket) {
      s.vx *= 0.96;
      s.vy *= 0.96;
      s.life -= 0.014;
    }
    const c = color(s.tone);
    c.setAlpha(255 * s.life);
    stroke(c);
    strokeWeight(s.rocket ? 4 : 2.5);
    point(s.x, s.y);
    if (s.rocket && s.vy >= 0) {
      for (let k = 0; k < 90; k++) {
        const v = p5.Vector.random2D().mult(random(1, 6));
        sparks.push({ x: s.x, y: s.y, vx: v.x, vy: v.y, life: 1, tone: s.tone });
      }
    }
    if (s.life <= 0 || (s.rocket && s.vy >= 0)) sparks.splice(i, 1);
  }
}

function mousePressed() {
  launch(mouseX);
}
