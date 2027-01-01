// Take the first number left, keep it, and strike out its multiples. Only the primes remain.
const COLS = 20, ROWS = 10;
let struck, prime, at;

function setup() {
  createCanvas(640, 400);
  textAlign(CENTER, CENTER);
  begin();
}

function begin() {
  struck = new Map([[1, "#29334d"]]);
  [prime, at] = [2, 4];
}

const TONES = { 2: "#6b8cf0", 3: "#c98a12", 5: "#2a9dbd", 7: "#dd5566", 11: "#b070d6", 13: "#2f9e6c" };

function draw() {
  const last = COLS * ROWS;
  const done = prime * prime > last;
  if (!done && frameCount % 3 === 0) {
    if (!struck.has(at)) struck.set(at, TONES[prime]);
    at += prime;
    if (at > last) {
      do prime += 1;
      while (struck.has(prime));
      at = prime * prime;
    }
  }
  background("#131b30");
  noStroke();
  for (let n = 1; n <= last; n++) {
    const [x, y] = [((n - 1) % COLS) * 31 + 25, floor((n - 1) / COLS) * 36 + 32];
    const tone = struck.get(n);
    const sure = !tone && (done || n < prime * prime);
    if (tone) {
      const c = color(tone);
      c.setAlpha(110);
      fill(c);
      square(x - 14, y - 14, 28, 4);
    }
    if (n === prime && !done) {
      fill("#e0a92e");
      circle(x, y, 31);
    }
    fill(n === prime && !done ? "#131b30" : sure ? "#eef1f8" : tone ? "#a3aec4" : "#a3aec4");
    textStyle(sure ? BOLD : NORMAL);
    text(n, x, y);
  }
  if (done && frameCount % 600 === 0) begin();
}
