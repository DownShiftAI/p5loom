// Drop sand in the middle. A cell with four grains topples and gives one to each side. The pattern is always the same.
const SIDE = 99;
let sand, picture;

function setup() {
  createCanvas(640, 400);
  background("#131b30");
  pixelDensity(1);
  noSmooth();
  picture = createImage(SIDE, SIDE);
  sand = new Int32Array(SIDE * SIDE);
  sand[(SIDE * SIDE - 1) / 2] = 24000;
}

const TONES = [[27, 37, 65], [42, 157, 189], [107, 140, 240], [224, 169, 46], [221, 85, 102]];

function draw() {
  for (let k = 0; k < 30; k++) {
    const next = sand.slice();
    for (let i = 0; i < sand.length; i++) {
      if (sand[i] < 4) continue;
      const give = floor(sand[i] / 4);
      next[i] -= give * 4;
      const x = i % SIDE;
      if (x > 0) next[i - 1] += give;
      if (x < SIDE - 1) next[i + 1] += give;
      if (i >= SIDE) next[i - SIDE] += give;
      if (i < SIDE * (SIDE - 1)) next[i + SIDE] += give;
    }
    sand = next;
  }
  picture.loadPixels();
  sand.forEach((n, i) => picture.pixels.set([...TONES[min(4, n)], 255], i * 4));
  picture.updatePixels();
  image(picture, 122, 2, SIDE * 4, SIDE * 4);
}
