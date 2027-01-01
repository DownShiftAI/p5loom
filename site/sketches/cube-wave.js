// Every column rises and falls as a sine wave, and waits longer the further it is from the middle.
const N = 15, S = 14;

function setup() {
  createCanvas(640, 400);
  noStroke();
}

function draw() {
  background("#131b30");
  translate(width / 2, 25);
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const away = dist(i, j, (N - 1) / 2, (N - 1) / 2);
      const h = map(sin(away * 0.62 - frameCount * 0.06), -1, 1, 20, 110);
      const [x, y] = [(i - j) * S, (i + j) * S * 0.55 + 130 - h];
      const d = S * 0.55;
      fill("#eef1f8");
      quad(x, y - d, x + S, y, x, y + d, x - S, y);
      fill("#6b8cf0");
      quad(x - S, y, x, y + d, x, y + d + h, x - S, y + h);
      fill("#c98a12");
      quad(x + S, y, x, y + d, x, y + d + h, x + S, y + h);
    }
  }
}
