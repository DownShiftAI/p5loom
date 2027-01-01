// A point goes round a circle. Its height is the sine, its distance across is the cosine. Time turns them into waves.
function setup() {
  createCanvas(640, 400);
}

function draw() {
  background("#131b30");
  const a = frameCount * 0.02;
  const R = 90;
  const [cx, cy] = [120, 200];
  stroke("#3a4666");
  noFill();
  circle(cx, cy, R * 2);
  line(240, cy, width - 10, cy);
  line(cx - R - 12, cy, cx + R + 12, cy);
  line(cx, cy - R - 12, cx, cy + R + 12);
  const [x, y] = [cx + R * cos(a), cy - R * sin(a)];
  stroke("#eef1f8");
  strokeWeight(2);
  line(cx, cy, x, y);
  strokeWeight(4);
  stroke("#e0a92e");
  line(x, cy, x, y);
  stroke("#6b8cf0");
  line(cx, cy, x, cy);
  strokeWeight(2.5);
  noFill();
  for (const [f, tone] of [[sin, "#e0a92e"], [cos, "#6b8cf0"]]) {
    stroke(tone);
    beginShape();
    for (let i = 0; i < width - 250; i++) vertex(240 + i, cy - R * f(a - i * 0.025));
    endShape();
  }
  strokeWeight(1);
  stroke("#a3aec4");
  line(x, y, 240, y);
  noStroke();
  fill("#eef1f8");
  circle(x, y, 11);
  fill("#a3aec4");
  text(`angle ${floor(degrees(a) % 360)} degrees`, 14, 24);
  fill("#e0a92e");
  text(`sine ${nf(sin(a), 1, 2)}`, 130, 24);
  fill("#6b8cf0");
  text(`cosine ${nf(cos(a), 1, 2)}`, 220, 24);
}
