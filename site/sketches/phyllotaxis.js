// Each new seed turns 137.5 degrees from the last one. Sunflowers use this angle. Change it a little and gaps appear.
let angle;

function setup() {
  createCanvas(640, 400);
  noStroke();
  angle = createSlider(136, 139, 137.5, 0.05).parent(createElement("label", "Angle"));
}

function draw() {
  background("#131b30");
  const count = min(900, frameCount * 6);
  for (let n = 0; n < count; n++) {
    const a = radians(n * angle.value());
    const r = 6.3 * sqrt(n);
    fill(lerpColor(color("#dd5566"), color("#e0a92e"), n / 900));
    circle(width / 2 + r * cos(a), height / 2 + r * sin(a), 3 + n / 180);
  }
  fill("#a3aec4");
  text(`${angle.value()} degrees`, 14, 24);
}
