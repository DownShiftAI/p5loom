// A circle and a triangle with the same number of points. Move every point part of the way, and one becomes the other.
const round_ = [], sharp = [];

function setup() {
  createCanvas(640, 400);
  const corner = (k) => p5.Vector.fromAngle(-HALF_PI + (k * TWO_PI) / 3, 170);
  for (let i = 0; i < 180; i++) {
    const side = floor(i / 60);
    round_.push(p5.Vector.fromAngle(-HALF_PI + (i * TWO_PI) / 180, 150));
    sharp.push(p5.Vector.lerp(corner(side), corner(side + 1), (i % 60) / 60));
  }
}

function draw() {
  background("#131b30");
  translate(width / 2, height / 2 + 15);
  const t = (1 - cos(frameCount * 0.03)) / 2;
  noFill();
  stroke("#3a4666");
  const shape = (list) => {
    beginShape();
    for (const p of list) vertex(p.x, p.y);
    endShape(CLOSE);
  };
  shape(round_);
  shape(sharp);
  stroke("#e0a92e");
  strokeWeight(4);
  shape(round_.map((p, i) => p5.Vector.lerp(p, sharp[i], t)));
  strokeWeight(1);
}
