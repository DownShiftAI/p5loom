// Heat starts at the bottom, spreads to its neighbours, and cools unevenly as it rises.
const W = 160, H = 100;
let heat = new Float32Array(W * (H + 2)), picture;

function setup() {
  createCanvas(640, 400);
  pixelDensity(1);
  picture = createImage(W, H);
}

function draw() {
  for (let x = 0; x < W; x++) for (const y of [H, H + 1]) heat[y * W + x] = noise(x * 0.08, frameCount * 0.06) > 0.38 ? 255 : 40;
  if (mouseIsPressed) {
    for (let dx = -4; dx < 5; dx++) for (let dy = -4; dy < 5; dy++) {
      const i = (floor(mouseY / 4) + dy) * W + floor(mouseX / 4) + dx;
      if (i >= 0 && i < heat.length) heat[i] = 255;
    }
  }
  picture.loadPixels();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const below = i + W;
      const mean = (heat[below - 1] + heat[below] + heat[below + 1] + heat[below + W]) / 4;
      heat[i] = max(0, mean - 1 - 5.5 * noise(x * 0.12, (y + frameCount) * 0.12));
      const h = heat[i];
      picture.pixels[i * 4] = max(19, min(255, h * 2.2));
      picture.pixels[i * 4 + 1] = max(27, min(230, h * 1.5 - 60));
      picture.pixels[i * 4 + 2] = max(48 - h * 0.4, h * 1.2 - 190);
      picture.pixels[i * 4 + 3] = 255;
    }
  }
  picture.updatePixels();
  image(picture, 0, 0, width, height);
}
