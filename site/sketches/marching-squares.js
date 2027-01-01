// Noise gives each corner of a grid a height. Look at four corners at a time, and the contour line draws itself.
const S = 10;

function setup() {
  createCanvas(640, 400);
}

const high = (x, y) => noise(x * 0.009, y * 0.009, frameCount * 0.004);

function draw() {
  background("#131b30");
  strokeWeight(1.5);
  const TONES = ["#2a9dbd", "#6b8cf0", "#b070d6", "#dd5566", "#e0a92e"];
  const field = [];
  for (let x = 0; x <= width; x += S) field.push(Array.from({ length: height / S + 1 }, (_, j) => high(x, j * S)));
  TONES.forEach((tone, k) => {
    const level = 0.3 + k * 0.09;
    stroke(tone);
    for (let i = 0; i < field.length - 1; i++) {
      for (let j = 0; j < field[i].length - 1; j++) {
        const [a, b, c, d] = [field[i][j], field[i + 1][j], field[i + 1][j + 1], field[i][j + 1]];
        const cuts = [];
        const cut = (p, q, x1, y1, x2, y2) => {
          if (p > level === q > level) return;
          const t = (level - p) / (q - p); // where along the side the level is reached
          cuts.push((i + lerp(x1, x2, t)) * S, (j + lerp(y1, y2, t)) * S);
        };
        cut(a, b, 0, 0, 1, 0);
        cut(b, c, 1, 0, 1, 1);
        cut(c, d, 1, 1, 0, 1);
        cut(d, a, 0, 1, 0, 0);
        for (let n = 0; n + 3 < cuts.length; n += 4) line(cuts[n], cuts[n + 1], cuts[n + 2], cuts[n + 3]);
      }
    }
  });
}
