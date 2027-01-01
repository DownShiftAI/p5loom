// Even: halve it. Odd: times 3, plus 1. Every number tried so far reaches 1, but nobody has proved it. Each path bends here.
let start = 1;

function setup() {
  createCanvas(640, 400);
  background("#131b30");
}

function draw() {
  for (let k = 0; k < 6 && start < 4000; k++) {
    start += 1;
    const path = [];
    for (let n = start; n !== 1; n = n % 2 ? (3 * n + 1) / 2 : n / 2) path.push(n % 2);
    push();
    translate(40, height - 70);
    rotate(1.25);
    const c = lerpColor(color("#2f9e6c"), color("#e0a92e"), (start % 97) / 97);
    c.setAlpha(28);
    stroke(c);
    strokeWeight(1.8);
    for (const odd of path.reverse()) {
      line(0, 0, 0, -6);
      translate(0, -6);
      rotate(odd ? -0.135 : 0.11);
    }
    pop();
  }
}
