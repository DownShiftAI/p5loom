// Every body turns around its parent, so a moon needs no special rule: it is a planet whose sun is a planet.
const sun = {
  size: 64, far: 0, turn: 0, tone: "#e0a92e",
  moons: [
    { size: 9, far: 55, turn: 0.04, tone: "#a3aec4" },
    { size: 15, far: 85, turn: 0.025, tone: "#dd5566", moons: [{ size: 5, far: 15, turn: 0.09, tone: "#eef1f8" }] },
    { size: 20, far: 128, turn: 0.016, tone: "#6b8cf0", moons: [{ size: 6, far: 19, turn: 0.07, tone: "#eef1f8" }] },
    {
      size: 30, far: 178, turn: 0.008, tone: "#b070d6",
      moons: [{ size: 5, far: 22, turn: 0.06, tone: "#2a9dbd" }, { size: 6, far: 30, turn: -0.04, tone: "#2f9e6c" }],
    },
  ],
};

function setup() {
  createCanvas(640, 400);
}

function draw() {
  background("#131b30");
  translate(width / 2, height / 2);
  show(sun);
}

function show(body) {
  push();
  rotate(body.turn * frameCount + body.far);
  translate(body.far, 0);
  noStroke();
  fill(body.tone);
  circle(0, 0, body.size);
  for (const moon of body.moons ?? []) {
    noFill();
    stroke("#29334d");
    circle(0, 0, moon.far * 2);
    show(moon);
  }
  pop();
}
