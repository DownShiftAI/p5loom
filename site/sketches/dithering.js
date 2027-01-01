// Only a few colours allowed. Round each pixel, then hand the error to its neighbours. Grey appears from black and white.
const W = 320, H = 200;
let source, levels, picture;

function setup() {
  createCanvas(640, 400);
  pixelDensity(1);
  noSmooth();
  levels = createSlider(2, 8, 2, 1).parent(createElement("label", "Shades"));
  picture = createImage(W, H);
}

// A lit ball over a floor, as shades from 0 to 1.
function shade(x, y, t) {
  const [dx, dy] = [(x - W / 2) / 75, (y - 92) / 75];
  const d = dx * dx + dy * dy;
  if (d < 1) return 0.08 + 0.92 * max(0, dx * cos(t) * 0.7 - dy * 0.5 + sqrt(1 - d) * (0.5 + 0.3 * sin(t)));
  const shadow = ((x - W / 2 + 50 * cos(t)) / 85) ** 2 + ((y - 178) / 12) ** 2;
  return y > 150 ? (shadow < 1 ? 0.12 : 0.55) : 0.2 + y / 520;
}

function draw() {
  const field = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) field[y * W + x] = shade(x, y, frameCount * 0.03);
  const n = levels.value() - 1;
  picture.loadPixels();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const v = constrain(round(field[i] * n) / n, 0, 1);
      const error = field[i] - v;
      if (x < W - 1) field[i + 1] += (error * 7) / 16;
      if (y < H - 1) {
        if (x > 0) field[i + W - 1] += (error * 3) / 16;
        field[i + W] += (error * 5) / 16;
        if (x < W - 1) field[i + W + 1] += error / 16;
      }
      picture.pixels[i * 4] = lerp(19, 238, v);
      picture.pixels[i * 4 + 1] = lerp(27, 225, v);
      picture.pixels[i * 4 + 2] = lerp(48, 190, v);
      picture.pixels[i * 4 + 3] = 255;
    }
  }
  picture.updatePixels();
  image(picture, 0, 0, width, height);
}
