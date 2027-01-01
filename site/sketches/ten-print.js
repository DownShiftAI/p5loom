// A famous one-line program for the Commodore 64: at each step, print one of two slashes by chance.
const S = 20;
let x = 0, y = 0, chance;

function setup() {
  createCanvas(640, 400);
  background("#131b30");
  chance = createSlider(0, 1, 0.5, 0.05).parent(createElement("label", "Chance of a backslash"));
}

function draw() {
  for (let i = 0; i < 4; i++) {
    noStroke();
    fill("#131b30");
    rect(x, y, S, S);
    stroke("#6b8cf0");
    strokeWeight(3);
    if (random() < chance.value()) line(x + 2, y + 2, x + S - 2, y + S - 2);
    else line(x + 2, y + S - 2, x + S - 2, y + 2);
    x += S;
    if (x >= width) [x, y] = [0, (y + S) % height];
  }
}
