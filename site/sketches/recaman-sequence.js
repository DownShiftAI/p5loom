// Step back by n if that number is new and above zero. If not, step forward. Each jump is drawn as a half circle.
let now, n, seen, jumps;

function setup() {
  createCanvas(640, 400);
  noFill();
  begin();
}

function begin() {
  [now, n, seen, jumps] = [0, 1, new Set([0]), []];
}

function draw() {
  background("#131b30");
  if (frameCount % 4 === 0) {
    const back = now - n;
    const next = back > 0 && !seen.has(back) ? back : now + n;
    jumps.push([now, next]);
    seen.add(next);
    now = next;
    n += 1;
  }
  const size = (width - 30) / max(20, ...seen);
  translate(15, height / 2);
  strokeWeight(1.6);
  jumps.forEach(([a, b], i) => {
    stroke(lerpColor(color("#2a9dbd"), color("#e0a92e"), i / 70));
    arc(((a + b) / 2) * size, 0, abs(b - a) * size, abs(b - a) * size, i % 2 ? 0 : PI, i % 2 ? PI : TWO_PI);
  });
  if (n > 72) begin();
}
