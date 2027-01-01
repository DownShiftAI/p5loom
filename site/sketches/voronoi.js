// Each place belongs to its nearest dot. Phone masts, shops and giraffes all divide their ground like this.
const W = 320, H = 200;
const TONES = [[107, 140, 240], [201, 138, 18], [42, 157, 189], [221, 85, 102], [176, 112, 214], [47, 158, 108]];
const dots = [];
let picture;

function setup() {
  createCanvas(640, 400);
  pixelDensity(1);
  picture = createImage(W, H);
  for (let i = 0; i < 20; i++) dots.push({ x: random(W), y: random(H), vx: random(-0.4, 0.4), vy: random(-0.4, 0.4) });
}

function draw() {
  for (const d of dots) {
    d.x += d.vx;
    d.y += d.vy;
    if (d.x < 0 || d.x > W) d.vx *= -1;
    if (d.y < 0 || d.y > H) d.vy *= -1;
  }
  picture.loadPixels();
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let [mine, first, second] = [0, 1e9, 1e9];
      for (let i = 0; i < dots.length; i++) {
        const far = (x - dots[i].x) ** 2 + (y - dots[i].y) ** 2;
        if (far < first) [mine, first, second] = [i, far, first];
        else if (far < second) second = far;
      }
      const light = Math.sqrt(second) - Math.sqrt(first) < 1.2 ? 0.25 : 0.75;
      const at = 4 * (y * W + x);
      for (let c = 0; c < 3; c++) picture.pixels[at + c] = TONES[mine % 6][c] * light;
      picture.pixels[at + 3] = 255;
    }
  }
  picture.updatePixels();
  image(picture, 0, 0, width, height);
  stroke("#eef1f8");
  strokeWeight(7);
  for (const d of dots) point(d.x * 2, d.y * 2);
}

function mousePressed() {
  dots.push({ x: mouseX / 2, y: mouseY / 2, vx: random(-0.4, 0.4), vy: random(-0.4, 0.4) });
  if (dots.length > 40) dots.shift();
}
