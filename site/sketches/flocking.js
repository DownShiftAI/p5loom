// Craig Reynolds' boids. Each bird uses three rules about its neighbours, and a flock appears.
const birds = [];
let align, gather, apart;

function setup() {
  createCanvas(640, 400);
  align = createSlider(0, 2, 1, 0.1).parent(createElement("label", "Match heading"));
  gather = createSlider(0, 2, 1, 0.1).parent(createElement("label", "Stay together"));
  apart = createSlider(0, 2, 1, 0.1).parent(createElement("label", "Keep apart"));
  for (let i = 0; i < 130; i++) birds.push({ at: createVector(random(width), random(height)), v: p5.Vector.random2D().mult(3) });
}

// A steering force: the change needed to go that way at full speed, held to a small limit.
const steer = (bird, way) => (way.magSq() ? way.setMag(3.5).sub(bird.v).limit(0.12) : way);

function draw() {
  background("#131b30");
  noStroke();
  for (const b of birds) {
    const heading = createVector();
    const middle = createVector();
    const away = createVector();
    for (const o of birds) {
      const d = p5.Vector.dist(b.at, o.at);
      if (o === b || d > 50) continue;
      heading.add(o.v);
      middle.add(p5.Vector.sub(o.at, b.at));
      if (d < 26) away.add(p5.Vector.sub(b.at, o.at).div(max(d * d, 1)));
    }
    b.push = steer(b, heading).mult(align.value()).add(steer(b, middle).mult(gather.value())).add(steer(b, away).mult(1.5 * apart.value()));
  }
  for (const b of birds) {
    b.v.add(b.push).limit(3.5);
    b.at.add(b.v);
    b.at.set((b.at.x + width) % width, (b.at.y + height) % height);
    push();
    translate(b.at.x, b.at.y);
    rotate(b.v.heading());
    fill("#6b8cf0");
    triangle(8, 0, -5, 4, -5, -4);
    pop();
  }
}
