// Two blocks, a wall and no friction. Make the big one 100 times heavier each time, and count the knocks: 3, 31, 314...
let small, big, knocks, digits;

function setup() {
  createCanvas(640, 400);
  digits = createSlider(1, 5, 3, 1).parent(createElement("label", "Digits of pi"));
  digits.input(begin);
  begin();
}

function begin() {
  small = { x: 130, w: 34, v: 0, m: 1 };
  big = { x: 330, w: 40 + digits.value() * 22, v: -2, m: 100 ** (digits.value() - 1) };
  knocks = 0;
}

function draw() {
  const PARTS = 20000;
  for (let i = 0; i < PARTS; i++) {
    small.x += small.v / PARTS;
    big.x += big.v / PARTS;
    if (small.x + small.w >= big.x && small.v > big.v) {
      const sum = small.m + big.m;
      const [v1, v2] = [small.v, big.v];
      small.v = ((small.m - big.m) * v1 + 2 * big.m * v2) / sum;
      big.v = ((big.m - small.m) * v2 + 2 * small.m * v1) / sum;
      knocks += 1;
    }
    if (small.x <= 40 && small.v < 0) {
      small.v *= -1;
      knocks += 1;
    }
  }
  background("#131b30");
  noStroke();
  fill("#a3aec4");
  rect(28, 60, 12, 270);
  rect(28, 330, 600, 6);
  fill("#e0a92e");
  rect(max(40, small.x), 330 - small.w, small.w, small.w);
  fill("#6b8cf0");
  rect(max(40 + small.w, big.x), 330 - big.w, big.w, big.w);
  fill("#eef1f8");
  textSize(40);
  text(knocks, 300, 100);
  textSize(13);
  fill("#a3aec4");
  text(`knocks. The big block weighs ${big.m.toLocaleString()} times the small one.`, 300, 124);
  if (big.x > width + 250) begin();
}
