// Walk in a circle through a field of noise. You end where you began, so the movement repeats with no jump.
let rough;

function setup() {
  createCanvas(640, 400);
  rough = createSlider(0, 8, 2, 0.1).parent(createElement("label", "Roughness"));
}

function draw() {
  background("#131b30");
  translate(width / 2, height / 2);
  const phase = (frameCount % 300) / 300 * TWO_PI;
  noFill();
  for (let ring = 0; ring < 14; ring++) {
    stroke(lerpColor(color("#2a9dbd"), color("#b070d6"), ring / 14));
    strokeWeight(1.8);
    beginShape();
    for (let a = 0; a < TWO_PI; a += 0.03) {
      const far = noise(50 + rough.value() * cos(a), 50 + rough.value() * sin(a) + ring * 0.05, 5 + cos(phase) + ring * 0.05);
      const r = (40 + ring * 10) * (0.5 + far) + 8 * sin(phase);
      vertex(r * cos(a), r * sin(a));
    }
    endShape(CLOSE);
  }
}
