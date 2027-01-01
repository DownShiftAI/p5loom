// Two chemicals. A feeds the dish, B eats A to make more B. Spots and stripes like an animal's coat appear.
const W = 200, H = 125;
let a = new Float32Array(W * H).fill(1), b = new Float32Array(W * H), picture;

function setup() {
  createCanvas(640, 400);
  pixelDensity(1);
  picture = createImage(W, H);
  for (let k = 0; k < 14; k++) seedAt(random(10, W - 10), random(10, H - 10));
}

function seedAt(x, y) {
  for (let dx = -3; dx < 4; dx++) for (let dy = -3; dy < 4; dy++) {
    const i = (floor(y) + dy) * W + floor(x) + dx;
    if (i >= 0 && i < b.length) b[i] = 1;
  }
}

function react() {
  const [na, nb] = [a.slice(), b.slice()];
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const spread = (m) => 0.2 * (m[i - 1] + m[i + 1] + m[i - W] + m[i + W]) + 0.05 * (m[i - W - 1] + m[i - W + 1] + m[i + W - 1] + m[i + W + 1]) - m[i];
      const abb = a[i] * b[i] * b[i];
      na[i] = a[i] + spread(a) - abb + 0.055 * (1 - a[i]);
      nb[i] = b[i] + 0.5 * spread(b) + abb - 0.117 * b[i];
    }
  }
  [a, b] = [na, nb];
}

function draw() {
  if (mouseIsPressed) seedAt((mouseX / width) * W, (mouseY / height) * H);
  for (let k = 0; k < 10; k++) react();
  picture.loadPixels();
  for (let i = 0; i < a.length; i++) {
    const v = constrain((a[i] - b[i]) * 1.4, 0, 1);
    picture.pixels[i * 4] = lerp(224, 19, v);
    picture.pixels[i * 4 + 1] = lerp(169, 27, v);
    picture.pixels[i * 4 + 2] = lerp(46, 48, v);
    picture.pixels[i * 4 + 3] = 255;
  }
  picture.updatePixels();
  image(picture, 0, 0, width, height);
}
