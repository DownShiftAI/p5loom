// Put numbers round a circle and join n to n times 2. A heart appears. Try 3, 4, or the numbers between.
let times;

function setup() {
  createCanvas(640, 400);
  times = createSlider(2, 12, 2, 0.01).parent(createElement("label", "Times"));
}

function draw() {
  background("#131b30");
  const by = times.value() === 2 ? 2 + ((frameCount * 0.004) % 8) : times.value();
  const at = (n) => p5.Vector.fromAngle((n * TWO_PI) / 200 + PI, 185).add(width / 2, height / 2);
  stroke("#3a4666");
  noFill();
  circle(width / 2, height / 2, 370);
  for (let n = 0; n < 200; n++) {
    const [a, b] = [at(n), at(n * by)];
    stroke(lerpColor(color("#dd5566"), color("#6b8cf0"), n / 200));
    line(a.x, a.y, b.x, b.y);
  }
  noStroke();
  fill("#eef1f8");
  text(`x ${nf(by, 1, 2)}`, 14, 24);
}
