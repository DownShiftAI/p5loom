// Visit every city by the shortest loop. Reverse a stretch of the route; keep the change if it is shorter.
let cities, best, tries;

function setup() {
  createCanvas(640, 400);
  begin();
}

function begin() {
  cities = Array.from({ length: 45 }, () => createVector(random(30, width - 30), random(40, height - 30)));
  best = lengthOf(cities);
  tries = 0;
}

const lengthOf = (route) => route.reduce((sum, c, i) => sum + p5.Vector.dist(c, route[(i + 1) % route.length]), 0);

function draw() {
  for (let n = 0; n < 60; n++) {
    const [a, b] = [floor(random(cities.length)), floor(random(cities.length))].sort((p, q) => p - q);
    const route = [...cities.slice(0, a), ...cities.slice(a, b + 1).reverse(), ...cities.slice(b + 1)];
    const long = lengthOf(route);
    if (long < best) [cities, best] = [route, long];
    tries += 1;
  }
  background("#131b30");
  stroke("#6b8cf0");
  strokeWeight(2.5);
  noFill();
  beginShape();
  for (const c of cities) vertex(c.x, c.y);
  endShape(CLOSE);
  noStroke();
  fill("#e0a92e");
  for (const c of cities) circle(c.x, c.y, 9);
  fill("#a3aec4");
  text(`${round(best)} pixels long after ${tries.toLocaleString()} tries`, 14, 24);
}

function mousePressed() {
  begin();
}
