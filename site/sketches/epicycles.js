// Any closed drawing is a sum of turning circles. Draw your own shape with the pointer and see.
let wheels, trail = [], time = 0, mine = [];

function setup() {
  createCanvas(640, 400);
  const heart = [];
  for (let a = 0; a < TWO_PI; a += TWO_PI / 120) heart.push({ x: 10 * 16 * sin(a) ** 3, y: -10 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) });
  analyse(heart);
}

// The discrete Fourier transform: how big each circle is, and where it starts.
function analyse(points) {
  const N = points.length;
  wheels = points.map((_, k) => {
    const speed = k > N / 2 ? k - N : k;
    let [re, im] = [0, 0];
    points.forEach((p, n) => {
      const a = (TWO_PI * speed * n) / N;
      re += p.x * cos(a) + p.y * sin(a);
      im += p.y * cos(a) - p.x * sin(a);
    });
    return { speed, r: sqrt(re * re + im * im) / N, start: atan2(im, re) };
  }).sort((a, b) => b.r - a.r);
  trail = [];
  time = 0;
}

function draw() {
  background("#131b30");
  noStroke();
  fill("#a3aec4");
  text("Draw a shape with the pointer, then let go.", 14, 24);
  translate(width / 2, height / 2);
  noFill();
  if (mine.length) {
    stroke("#2a9dbd");
    strokeWeight(3);
    beginShape();
    for (const p of mine) vertex(p.x, p.y);
    endShape();
    return;
  }
  strokeWeight(1);
  let [x, y] = [0, 0];
  for (const w of wheels) {
    const [px, py] = [x, y];
    x += w.r * cos(w.speed * time + w.start);
    y += w.r * sin(w.speed * time + w.start);
    if (w.r < 0.5) continue;
    stroke("#3a4666");
    if (w.speed) circle(px, py, w.r * 2);
    stroke("#a3aec4");
    line(px, py, x, y);
  }
  trail.push({ x, y });
  time += TWO_PI / 360;
  if (time > TWO_PI) [time, trail] = [0, []];
  stroke("#e0a92e");
  strokeWeight(3);
  beginShape();
  for (const p of trail) vertex(p.x, p.y);
  endShape();
}

function mouseDragged() {
  if (mine.length < 300) mine.push({ x: mouseX - width / 2, y: mouseY - height / 2 });
}

function mouseReleased() {
  if (mine.length > 8) analyse(mine);
  mine = [];
}
