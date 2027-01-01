// Pick a pivot, put smaller values on its left and larger on its right, then do the same on each side.
let bars, steps, colours;

function setup() {
  createCanvas(640, 400);
  noStroke();
  begin();
}

function begin() {
  bars = shuffle(Array.from({ length: 160 }, (_, n) => n + 1));
  steps = sortSteps(0, bars.length - 1);
}

// A generator pauses after each swap, so the sorting can be watched.
function* sortSteps(from, to) {
  if (from >= to) return;
  const pivot = bars[to];
  let edge = from;
  for (let i = from; i <= to; i++) {
    if (bars[i] <= pivot) {
      [bars[edge], bars[i]] = [bars[i], bars[edge]];
      edge += 1;
    }
    yield { from, to, edge, i };
  }
  yield* sortSteps(from, edge - 2);
  yield* sortSteps(edge, to);
}

function draw() {
  background("#131b30");
  let now;
  for (let n = 0; n < 3; n++) now = steps.next().value;
  const w = width / bars.length;
  bars.forEach((v, n) => {
    fill(!now ? "#2f9e6c" : n === now.i ? "#e0a92e" : n === now.edge ? "#dd5566" : n >= now.from && n <= now.to ? "#6b8cf0" : "#29334d");
    const h = (v / bars.length) * (height - 20);
    rect(n * w, height - h, w - 0.8, h);
  });
}

function mousePressed() {
  begin();
}
