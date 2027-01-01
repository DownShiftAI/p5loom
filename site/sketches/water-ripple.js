// Each point becomes the average of its neighbours, less where it was before. That is enough to make waves.
const W = 320, H = 200;
let now = new Float32Array(W * H), before = new Float32Array(W * H), picture;

function setup() {
  createCanvas(640, 400);
  pixelDensity(1);
  picture = createImage(W, H);
}

const drop = (x, y) => {
  if (x > 1 && y > 1 && x < W - 2 && y < H - 2) before[floor(y) * W + floor(x)] = 700;
};

function draw() {
  if (frameCount % 24 === 1) drop(random(W), random(H));
  if (mouseIsPressed) drop(mouseX / 2, mouseY / 2);
  picture.loadPixels();
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      now[i] = ((before[i - 1] + before[i + 1] + before[i - W] + before[i + W]) / 2 - now[i]) * 0.985;
      const v = now[i];
      picture.pixels[i * 4] = 19 + v * 0.9;
      picture.pixels[i * 4 + 1] = 50 + v * 1.6;
      picture.pixels[i * 4 + 2] = 90 + v * 2.2;
      picture.pixels[i * 4 + 3] = 255;
    }
  }
  picture.updatePixels();
  image(picture, 0, 0, width, height);
  [now, before] = [before, now];
}
