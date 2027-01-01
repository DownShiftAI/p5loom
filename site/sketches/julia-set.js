// The same rule as the Mandelbrot set, but c is fixed and z starts at the pixel. Move the pointer to change c.
const W = 320, H = 200;
let picture;

function setup() {
  createCanvas(640, 400);
  pixelDensity(1);
  picture = createImage(W, H);
}

function draw() {
  const t = frameCount * 0.008;
  const moved = mouseX || mouseY;
  const ca = moved ? map(mouseX, 0, width, -1, 0.5, true) : 0.7885 * cos(t + 2.6);
  const cb = moved ? map(mouseY, 0, height, -0.9, 0.9, true) : 0.7885 * sin(t + 2.6);
  picture.loadPixels();
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      let [x, y, n] = [(i - W / 2) * 0.0108, (j - H / 2) * 0.0108, 0];
      while (n < 60 && x * x + y * y < 8) {
        const next = x * x - y * y + ca;
        y = 2 * x * y + cb;
        x = next;
        n++;
      }
      const v = sqrt(n / 60);
      const at = 4 * (j * W + i);
      picture.pixels[at] = 19 + 200 * v * v;
      picture.pixels[at + 1] = 27 + 150 * v;
      picture.pixels[at + 2] = 48 + 200 * v;
      picture.pixels[at + 3] = 255;
    }
  }
  picture.updatePixels();
  image(picture, 0, 0, width, height);
  noStroke();
  fill("#eef1f8");
  text(`c = ${nf(ca, 1, 3)} ${cb < 0 ? "-" : "+"} ${nf(abs(cb), 1, 3)}i`, 14, height - 14);
}
