// Each circle grows until it touches a neighbour. New ones start wherever there is still room.
let circles;

function setup() {
  createCanvas(640, 400);
  begin();
}

function begin() {
  circles = [];
}

function draw() {
  background("#131b30");
  for (let n = 0; n < 30; n++) {
    const c = { x: random(width), y: random(height), r: 2, growing: true, tone: random(["#6b8cf0", "#2a9dbd", "#b070d6", "#e0a92e"]) };
    if (circles.every((o) => dist(c.x, c.y, o.x, o.y) > o.r + 5)) circles.push(c);
  }
  noFill();
  strokeWeight(2);
  for (const c of circles) {
    if (c.growing) {
      const wall = c.x < c.r || c.y < c.r || c.x > width - c.r || c.y > height - c.r;
      const touches = circles.some((o) => o !== c && dist(c.x, c.y, o.x, o.y) < c.r + o.r + 2);
      if (wall || touches || c.r > 60) c.growing = false;
      else c.r += 0.5;
    }
    stroke(c.tone);
    circle(c.x, c.y, c.r * 2);
  }
}

function mousePressed() {
  begin();
}
