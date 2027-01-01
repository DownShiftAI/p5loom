// Newton's way to solve z^n = 1: guess, follow the slope, repeat. Colour each guess by the answer it reaches.
let power;
const W = 320, H = 200;

function setup() {
  createCanvas(640, 400);
  pixelDensity(1);
  power = createSlider(3, 6, 3, 1).parent(createElement("label", "n"));
  power.input(redraw);
  noLoop();
}

const TONES = [[107, 140, 240], [224, 169, 46], [221, 85, 102], [47, 158, 108], [176, 112, 214], [42, 157, 189]];

function draw() {
  const n = power.value();
  const picture = createImage(W, H);
  picture.loadPixels();
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      let [x, y, k] = [(i - W / 2) * 0.014, (j - H / 2) * 0.014, 0];
      for (; k < 32; k++) {
        // z becomes z - (z^n - 1) / (n z^(n-1)), which is ((n - 1) z + z^(1-n)) / n
        const [r, a] = [Math.hypot(x, y) || 1e-6, Math.atan2(y, x)];
        const s = r ** (1 - n);
        const [nx, ny] = [((n - 1) * x + s * Math.cos((1 - n) * a)) / n, ((n - 1) * y + s * Math.sin((1 - n) * a)) / n];
        const moved = Math.hypot(nx - x, ny - y);
        [x, y] = [nx, ny];
        if (moved < 1e-3) break;
      }
      const root = (Math.round((Math.atan2(y, x) * n) / TWO_PI) + n) % n;
      const light = 1 - Math.min(0.85, k / 20);
      const at = 4 * (j * W + i);
      for (let c = 0; c < 3; c++) picture.pixels[at + c] = TONES[root][c] * light;
      picture.pixels[at + 3] = 255;
    }
  }
  picture.updatePixels();
  image(picture, 0, 0, width, height);
}
