// Compare neighbours and swap them if they are in the wrong order. Large values rise like bubbles.
let bars, i, j;

function setup() {
  createCanvas(640, 400);
  noStroke();
  begin();
}

function begin() {
  bars = shuffle(Array.from({ length: 80 }, (_, n) => n + 1));
  [i, j] = [0, 0];
}

function draw() {
  background("#131b30");
  for (let n = 0; n < 6 && i < bars.length; n++) {
    if (bars[j] > bars[j + 1]) [bars[j], bars[j + 1]] = [bars[j + 1], bars[j]];
    j += 1;
    if (j >= bars.length - i - 1) [i, j] = [i + 1, 0];
  }
  const w = width / bars.length;
  bars.forEach((v, n) => {
    fill(n === j ? "#e0a92e" : n >= bars.length - i ? "#2f9e6c" : "#6b8cf0");
    const h = (v / bars.length) * (height - 20);
    rect(n * w, height - h, w - 1, h);
  });
}

function mousePressed() {
  begin();
}
