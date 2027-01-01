// Colour each pixel by its distance to the nearest point. It looks like cells, or light on the floor of a pool.
const W = 160, H = 100;
const seeds = [];
let picture;

function setup() {
  createCanvas(640, 400);
  pixelDensity(1);
  picture = createImage(W, H);
  for (let i = 0; i < 22; i++) seeds.push({ x: random(W), y: random(H), vx: random(-0.3, 0.3), vy: random(-0.3, 0.3) });
}

function draw() {
  for (const s of seeds) {
    s.x = (s.x + s.vx + W) % W;
    s.y = (s.y + s.vy + H) % H;
  }
  picture.loadPixels();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let [first, second] = [1e9, 1e9];
      for (const s of seeds) {
        const d = (x - s.x) ** 2 + (y - s.y) ** 2;
        if (d < first) [first, second] = [d, first];
        else if (d < second) second = d;
      }
      const edge = constrain(1 - (sqrt(second) - sqrt(first)) / 9, 0, 1) ** 3;
      const at = 4 * (y * W + x);
      picture.pixels[at] = 19 + 190 * edge;
      picture.pixels[at + 1] = 60 + 170 * edge - sqrt(first);
      picture.pixels[at + 2] = 100 + 130 * edge;
      picture.pixels[at + 3] = 255;
    }
  }
  picture.updatePixels();
  image(picture, 0, 0, width, height);
}
