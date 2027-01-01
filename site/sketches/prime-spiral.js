// Write the numbers in a spiral and mark the primes. Nobody fully knows why they line up on diagonals.
const S = 5;
let x, y, n, way, run, left;

function setup() {
  createCanvas(640, 400);
  begin();
}

function begin() {
  background("#131b30");
  [x, y, n, way, run, left] = [0, 0, 1, 0, 1, 1];
}

function isPrime(k) {
  if (k < 2) return false;
  for (let i = 2; i * i <= k; i++) if (k % i === 0) return false;
  return true;
}

function draw() {
  noStroke();
  for (let i = 0; i < 40 && n < 16500; i++) {
    if (isPrime(n)) {
      fill(n % 4 === 1 ? "#e0a92e" : "#6b8cf0");
      circle(width / 2 + x * S, height / 2 + y * S, S * 0.9);
    }
    [x, y] = [x + [1, 0, -1, 0][way], y + [0, -1, 0, 1][way]];
    n += 1;
    left -= 1;
    if (left) continue;
    way = (way + 1) % 4;
    if (way % 2 === 0) run += 1;
    left = run;
  }
}
