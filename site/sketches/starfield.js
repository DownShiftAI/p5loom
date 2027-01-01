// Each star has a depth z. Dividing x and y by z gives perspective: as z shrinks, the star rushes outwards.
const stars = [];
let speed;

function setup() {
  createCanvas(640, 400);
  speed = createSlider(1, 40, 12, 1).parent(createElement("label", "Speed"));
  for (let i = 0; i < 500; i++) stars.push({ x: random(-width, width), y: random(-height, height), z: random(1, width) });
}

function draw() {
  background("#131b30");
  translate(width / 2, height / 2);
  for (const s of stars) {
    const before = s.z;
    s.z -= speed.value();
    if (s.z < 1) {
      Object.assign(s, { x: random(-width, width), y: random(-height, height), z: width });
      continue;
    }
    const near = 1 - s.z / width;
    stroke(238, 241, 248, 60 + 195 * near);
    strokeWeight(0.5 + 3 * near);
    line((s.x / before) * 300, (s.y / before) * 300, (s.x / s.z) * 300, (s.y / s.z) * 300);
  }
}
