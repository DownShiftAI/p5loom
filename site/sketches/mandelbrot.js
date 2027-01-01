// For each pixel c, repeat z = z * z + c. Pixels where z stays small are in the set. Click to zoom in, press R to reset.
let view = { x: -0.6, y: 0, w: 3.6 };

function setup() {
  createCanvas(640, 400);
  pixelDensity(1);
  noLoop();
}

function draw() {
  const limit = 100 + 40 * log(3.6 / view.w);
  const size = view.w / width;
  loadPixels();
  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const [cx, cy] = [view.x + (px - width / 2) * size, view.y + (py - height / 2) * size];
      let [x, y, n] = [0, 0, 0];
      while (n < limit && x * x + y * y < 16) {
        [x, y] = [x * x - y * y + cx, 2 * x * y + cy];
        n++;
      }
      const t = n >= limit ? 0 : sqrt(n / limit);
      const at = 4 * (py * width + px);
      pixels[at] = n >= limit ? 8 : 19 + 230 * t;
      pixels[at + 1] = n >= limit ? 12 : 27 + 170 * t * t;
      pixels[at + 2] = n >= limit ? 24 : 48 + 190 * t * (1.3 - t);
      pixels[at + 3] = 255;
    }
  }
  updatePixels();
}

function mousePressed() {
  const size = view.w / width;
  view = { x: view.x + (mouseX - width / 2) * size, y: view.y + (mouseY - height / 2) * size, w: view.w / 3 };
  redraw();
}

function keyPressed() {
  if (key !== "r" && key !== "R") return;
  view = { x: -0.6, y: 0, w: 3.6 };
  redraw();
}
