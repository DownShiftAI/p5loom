// A grid of points lifted by Perlin noise. Slide the noise towards you and you are flying.
const COLS = 34, ROWS = 26;

function setup() {
  createCanvas(640, 400);
}

function draw() {
  background("#131b30");
  const fly = frameCount * 0.05;
  strokeWeight(1);
  const at = (i, j) => {
    const far = 1.1 + j * 0.16; // rows further away
    const high = noise(i * 0.23, (j + floor(fly * 5)) * 0.17) * 430;
    const slide = (fly * 5) % 1;
    const f = far - slide * 0.16;
    return [width / 2 + ((i - COLS / 2) * 95) / f, 140 + (430 - high) / f];
  };
  const grid = Array.from({ length: ROWS }, (_, j) => Array.from({ length: COLS }, (_, i) => at(i, j)));
  for (let j = ROWS - 2; j >= 0; j--) {
    stroke(lerpColor(color("#6b8cf0"), color("#1b2541"), j / ROWS));
    fill("#131b30");
    beginShape(TRIANGLE_STRIP);
    for (let i = 0; i < COLS; i++) {
      vertex(...grid[j][i]);
      vertex(...grid[j + 1][i]);
    }
    endShape();
  }
}
