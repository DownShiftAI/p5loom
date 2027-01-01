// The convex hull: a string pulled tight round the dots. From each corner, take the dot with everything else on one side.
let dots, hull, next, look;

function setup() {
  createCanvas(640, 400);
  begin();
}

function begin() {
  dots = Array.from({ length: 45 }, () => createVector(random(60, width - 60), random(50, height - 50))).sort((a, b) => a.x - b.x);
  hull = [dots[0]];
  [next, look] = [dots[1], 0];
}

function draw() {
  background("#131b30");
  const at = hull.at(-1);
  const closed = hull.length > 1 && at === hull[0];
  if (!closed) {
    const d = dots[look];
    if (d !== at && p5.Vector.sub(next, at).cross(p5.Vector.sub(d, at)).z < 0) next = d;
    stroke("#3a4666");
    line(at.x, at.y, d.x, d.y);
    stroke("#2a9dbd");
    line(at.x, at.y, next.x, next.y);
    look += 1;
    if (look === dots.length) {
      hull.push(next);
      [next, look] = [dots.find((p) => p !== next), 0];
    }
  }
  stroke("#e0a92e");
  strokeWeight(3);
  fill(224, 169, 46, closed ? 50 : 0);
  beginShape();
  for (const p of hull) vertex(p.x, p.y);
  endShape();
  stroke("#eef1f8");
  strokeWeight(8);
  for (const p of dots) point(p.x, p.y);
  strokeWeight(1.5);
}

function mousePressed() {
  begin();
}
