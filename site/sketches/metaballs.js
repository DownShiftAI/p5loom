// Every ball adds size / distance to every pixel. Where the sum passes a limit the blobs join.
const W = 160, H = 100;
const balls = [];
let picture;

function setup() {
  createCanvas(640, 400);
  pixelDensity(1);
  picture = createImage(W, H);
  for (let i = 0; i < 8; i++) balls.push({ x: random(W), y: random(H), vx: random(-0.6, 0.6), vy: random(-0.6, 0.6), r: random(7, 15) });
}

function draw() {
  for (const b of balls) {
    b.x += b.vx;
    b.y += b.vy;
    if (b.x < 0 || b.x > W) b.vx *= -1;
    if (b.y < 0 || b.y > H) b.vy *= -1;
  }
  const [low, high] = [color("#131b30"), color("#dd5566")];
  const bright = color("#e0a92e");
  picture.loadPixels();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let sum = 0;
      for (const b of balls) sum += (b.r * b.r) / ((x - b.x) ** 2 + (y - b.y) ** 2 + 1);
      const [from, to, t] = sum < 1 ? [low, high, sum ** 4] : [high, bright, min(1, (sum - 1) / 2)];
      const at = 4 * (y * W + x);
      for (let k = 0; k < 3; k++) picture.pixels[at + k] = lerp(from.levels[k], to.levels[k], t);
      picture.pixels[at + 3] = 255;
    }
  }
  picture.updatePixels();
  image(picture, 0, 0, width, height);
}
