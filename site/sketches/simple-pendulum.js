// Gravity pulls a pendulum back by sin(angle). Long ones swing slowly, short ones fast, so a row makes waves.
const N = 14;

function setup() {
  createCanvas(640, 400);
}

const bobs = Array.from({ length: N }, (_, i) => {
  const turns = 14 + i; // full swings in the time the pattern takes to repeat
  return { angle: 0.6, v: 0, len: 340 * (14 / turns) ** 2 };
});

function draw() {
  background("#131b30");
  translate(width / 2, 16);
  bobs.forEach((b, i) => {
    for (let k = 0; k < 4; k++) {
      b.v += ((-0.35 / b.len) * sin(b.angle)) / 4;
      b.angle += b.v / 4;
    }
    const [x, y] = [b.len * sin(b.angle), b.len * cos(b.angle)];
    const tone = lerpColor(color("#dd5566"), color("#2a9dbd"), i / N);
    stroke("#3a4666");
    line(0, 0, x, y);
    noStroke();
    fill(tone);
    circle(x, y, 20);
  });
}
