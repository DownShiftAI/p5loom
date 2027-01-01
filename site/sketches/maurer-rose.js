// Take a rose, then join points that are a fixed number of degrees apart. Straight lines make the lace.
let petals, jump;

function setup() {
  createCanvas(640, 400);
  petals = createSlider(2, 9, 6, 1).parent(createElement("label", "Petals"));
  jump = createSlider(1, 179, 71, 1).parent(createElement("label", "Degrees"));
}

function draw() {
  background("#131b30");
  translate(width / 2, height / 2);
  noFill();
  const trace = (step, tone, weight) => {
    stroke(tone);
    strokeWeight(weight);
    beginShape();
    for (let i = 0; i <= 360; i++) {
      const a = radians(i * step);
      const r = 185 * sin(petals.value() * a);
      vertex(r * cos(a), r * sin(a));
    }
    endShape();
  };
  trace(jump.value(), "#6b8cf0", 1);
  trace(1, "#e0a92e", 3);
}
