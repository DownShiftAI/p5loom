// Press space or click to flap. Gravity does the rest.
let bird, pipes, score, over, waiting;

function setup() {
  createCanvas(640, 400);
  noStroke();
  begin();
}

function begin() {
  bird = { y: 180, v: 0 };
  pipes = [{ x: 330, gap: 90 }, { x: 540, gap: 170 }];
  [score, over, waiting] = [0, false, true];
}

function draw() {
  background("#131b30");
  if (waiting) bird.y = 180 + 8 * sin(frameCount * 0.08);
  else if (!over) {
    bird.v += 0.45;
    bird.y += bird.v;
    if (!pipes.length || pipes.at(-1).x < width - 210) pipes.push({ x: width, gap: random(70, height - 190) });
    for (const p of pipes) {
      p.x -= 3;
      if (p.x < 52 && !p.done) {
        p.done = true;
        score += 1;
      }
      if (p.x < 136 && p.x + 52 > 104 && (bird.y - 13 < p.gap || bird.y + 13 > p.gap + 130)) over = true;
    }
    if (pipes[0].x < -60) pipes.shift();
    if (bird.y > height || bird.y < 0) over = true;
  }
  fill("#2f9e6c");
  for (const p of pipes) {
    rect(p.x, 0, 52, p.gap);
    rect(p.x, p.gap + 130, 52, height);
  }
  push();
  translate(120, bird.y);
  rotate(constrain(bird.v * 0.06, -0.5, 1));
  fill("#e0a92e");
  ellipse(0, 0, 34, 27);
  fill("#dd5566");
  triangle(15, -4, 26, 1, 15, 6);
  fill("#131b30");
  circle(8, -5, 5);
  pop();
  fill("#eef1f8");
  text(over ? `${score} passed. Press space or click to play again.` : waiting ? "Press space or click to flap." : `${score} passed`, 14, 24);
}

function flap() {
  if (over) begin();
  waiting = false;
  bird.v = -7;
}

function keyPressed() {
  if (key !== " ") return true;
  flap();
  return false;
}

function mousePressed() {
  flap();
}
