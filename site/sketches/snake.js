// Use the arrow keys. The snake is a list of squares: add one in front, and remove the last unless it ate.
const S = 20;
let body_, way, turns, food, over, waiting = true;

function setup() {
  createCanvas(640, 400);
  frameRate(11);
  noStroke();
  begin();
}

function begin() {
  body_ = [[8, 10], [7, 10], [6, 10], [5, 10]];
  [way, turns, over] = [[1, 0], [], false];
  drop();
}

function drop() {
  do food = [floor(random(width / S)), floor(random(height / S))];
  while (body_.some((b) => `${b}` === `${food}`));
}

function draw() {
  background("#131b30");
  if (!over && !waiting) {
    const turn = turns.shift();
    if (turn && turn[0] !== -way[0]) way = turn;
    const head = [body_[0][0] + way[0], body_[0][1] + way[1]];
    over = head[0] < 0 || head[1] < 0 || head[0] >= width / S || head[1] >= height / S || body_.some((b) => `${b}` === `${head}`);
    if (!over) {
      body_.unshift(head);
      if (`${head}` === `${food}`) drop();
      else body_.pop();
    }
  }
  fill("#dd5566");
  circle((food[0] + 0.5) * S, (food[1] + 0.5) * S, S * 0.8);
  body_.forEach(([x, y], i) => {
    fill(i ? "#2f9e6c" : "#e0a92e");
    rect(x * S + 1, y * S + 1, S - 2, S - 2, 5);
  });
  fill("#a3aec4");
  text(over ? `Length ${body_.length}. Press an arrow key or click to play again.` : `Length ${body_.length}. Press an arrow key to ${waiting ? "start" : "turn"}.`, 14, 24);
}

const KEYS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

function keyPressed() {
  if (!KEYS[key]) return true;
  if (over) begin();
  turns.push(KEYS[key]);
  waiting = false;
  return false; // the page must not scroll
}

function mousePressed() {
  if (over) begin();
}
