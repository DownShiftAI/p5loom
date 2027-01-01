// Hankin's method. From the middle of every side send two lines at an angle. Where they meet, a star pattern appears.
let angle;
const S = 80;

function setup() {
  createCanvas(640, 400);
  angle = createSlider(20, 80, 67, 1).parent(createElement("label", "Angle"));
}

function draw() {
  background("#131b30");
  const a = radians(angle.value());
  for (let x = S / 2; x < width; x += S) {
    for (let y = S / 2; y < height; y += S) {
      push();
      translate(x, y);
      for (let k = 0; k < 4; k++) {
        rotate(HALF_PI);
        // From the middle of this side to where it meets the line from the next side, on the diagonal.
        const t = S / 2 / (sin(a) + cos(a));
        for (const side of [1, -1]) {
          const [px, py] = [side * t * cos(a), -S / 2 + t * sin(a)];
          stroke("#e0a92e");
          strokeWeight(3);
          line(0, -S / 2, px, py);
          stroke("#2a9dbd");
          strokeWeight(1.2);
          line(0, -S / 2, side * (S / 2) * cos(a) * 1.6, -S / 2 + (S / 2) * sin(a) * 1.6);
        }
      }
      pop();
    }
  }
}
