// x = 16 sin(t)^3, y = 13 cos(t) - 5 cos(2t) - 2 cos(3t) - cos(4t). A heart from nothing but sines.
function setup() {
  createCanvas(640, 400);
}

const heartAt = (t) => [16 * sin(t) ** 3, -(13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t))];

function draw() {
  background("#131b30");
  translate(width / 2, height / 2 - 8);
  const beat = 10.5 + 0.7 * abs(sin(frameCount * 0.05)) ** 6;
  const until = min(TWO_PI, frameCount * 0.03);
  noStroke();
  fill(221, 85, 102, until >= TWO_PI ? 220 : 60);
  beginShape();
  for (let t = 0; t < until; t += 0.03) vertex(heartAt(t)[0] * beat, heartAt(t)[1] * beat);
  endShape();
  if (until >= TWO_PI) return;
  fill("#eef1f8");
  const [x, y] = heartAt(until);
  circle(x * beat, y * beat, 12);
}
