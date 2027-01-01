// Throw dots at a square. The share that lands in the circle is pi / 4, so four times that share is near pi.
let inside = 0, total = 0;
const history_ = [];

function setup() {
  createCanvas(640, 400);
  background("#131b30");
}

function draw() {
  strokeWeight(2);
  for (let i = 0; i < 60 && total < 60000; i++) {
    const [x, y] = [random(-1, 1), random(-1, 1)];
    const hit = x * x + y * y < 1;
    inside += hit;
    total += 1;
    stroke(hit ? "#e0a92e" : "#3a4666");
    point(200 + x * 185, 200 + y * 185);
  }
  const guess = (4 * inside) / total;
  if (total < 60000) history_.push(guess);
  noStroke();
  fill("#131b30");
  rect(400, 0, 240, 400);
  fill("#eef1f8");
  textSize(30);
  text(nf(guess, 1, 4), 415, 60);
  textSize(13);
  fill("#a3aec4");
  text(`after ${total.toLocaleString()} dots`, 415, 84);
  const at = (v) => map(v, 2.9, 3.4, 370, 120, true);
  stroke("#dd5566");
  strokeWeight(1);
  line(415, at(PI), 625, at(PI));
  noFill();
  stroke("#e0a92e");
  beginShape();
  history_.forEach((v, i) => vertex(map(i, 0, max(100, history_.length), 415, 625), at(v)));
  endShape();
}
