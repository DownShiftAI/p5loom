// Four equal triangles in one square. Slide them and the space left over is c squared, then a squared plus b squared.
let side;

function setup() {
  createCanvas(640, 400);
  side = createSlider(60, 190, 110, 1).parent(createElement("label", "Side a"));
}

function draw() {
  background("#131b30");
  const a = side.value();
  const b = 300 - a;
  const wait = (1 - cos(frameCount * 0.015)) / 2;
  const t = constrain(wait * 1.6 - 0.3, 0, 1);
  const s = t * t * (3 - 2 * t);
  translate(170, 50);
  noStroke();
  fill("#1b2541");
  square(0, 0, 300);
  // Each triangle: where it starts, and how far it slides. Same size all the time.
  const parts = [
    { p: [[0, 0], [a, 0], [0, b]], by: [0, 0] },
    { p: [[a, 0], [300, 0], [300, a]], by: [0, b] },
    { p: [[300, a], [300, 300], [b, 300]], by: [-b, -a] },
    { p: [[0, b], [0, 300], [b, 300]], by: [a, 0] },
  ];
  parts.forEach(({ p, by }, i) => {
    fill(["#6b8cf0", "#2a9dbd", "#6b8cf0", "#2a9dbd"][i]);
    stroke("#131b30");
    triangle(...p.flatMap(([x, y]) => [x + by[0] * s, y + by[1] * s]));
  });
  noStroke();
  fill("#eef1f8");
  textAlign(CENTER, CENTER);
  textSize(20);
  if (s < 0.02) text("c²", 150, 150);
  if (s > 0.98) {
    text("a²", a / 2, b + a / 2);
    text("b²", a + b / 2, b / 2);
  }
  textSize(13);
  textAlign(LEFT, BASELINE);
}
