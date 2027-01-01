// Multiply two arrows: add their angles, multiply their lengths. Move the pointer to move the gold one.
function setup() {
  createCanvas(640, 400);
}

function draw() {
  background("#131b30");
  const U = 75;
  const [ox, oy] = [width / 2, height / 2];
  const moved = mouseX || mouseY;
  const z = moved ? [(mouseX - ox) / U, (oy - mouseY) / U] : [1.5 * cos(frameCount * 0.012), 1.2 * sin(frameCount * 0.012)];
  const w = [1, 0.7];
  const product = [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]];
  stroke("#29334d");
  strokeWeight(1);
  for (let i = -4; i <= 4; i++) {
    line(ox + i * U, 0, ox + i * U, height);
    line(0, oy + i * U, width, oy + i * U);
  }
  noFill();
  stroke("#a3aec4");
  circle(ox, oy, U * 2);
  const arrow = ([x, y], tone, name, row) => {
    const [px, py] = [ox + x * U, oy - y * U];
    stroke(tone);
    strokeWeight(4);
    line(ox, oy, px, py);
    strokeWeight(12);
    point(px, py);
    noStroke();
    fill(tone);
    text(`${name}: length ${nf(Math.hypot(x, y), 1, 2)}, angle ${round(degrees(atan2(y, x)))}`, 14, 24 + row * 20);
  };
  arrow(w, "#6b8cf0", "w", 1);
  arrow(z, "#e0a92e", "z", 0);
  arrow(product, "#dd5566", "z × w", 2);
}
