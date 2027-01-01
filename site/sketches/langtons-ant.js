// On a dark square turn right, on a light square turn left, flip the square, step. After 10,000 steps it builds a road.
const S = 4;
const lit = new Set();
const ant = { x: 80, y: 55, way: 0, steps: 0 };
const WAYS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

function setup() {
  createCanvas(640, 400);
  background("#131b30");
}

function draw() {
  noStroke();
  for (let i = 0; i < 60; i++) {
    const spot = `${ant.x},${ant.y}`;
    const on = lit.has(spot);
    ant.way = (ant.way + (on ? 3 : 1)) % 4;
    if (on) lit.delete(spot);
    else lit.add(spot);
    fill(on ? "#131b30" : "#e0a92e");
    rect(ant.x * S, ant.y * S, S, S);
    ant.x = (ant.x + WAYS[ant.way][0] + width / S) % (width / S);
    ant.y = (ant.y + WAYS[ant.way][1] + height / S) % (height / S);
    ant.steps += 1;
  }
  fill("#131b30");
  rect(0, 0, 150, 30);
  fill("#a3aec4");
  text(`${ant.steps.toLocaleString()} steps`, 14, 22);
}
