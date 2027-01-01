// You are on the left: move the pointer up and down. The other side follows the ball, but not quite fast enough.
let ball, them, score = [0, 0];

function setup() {
  createCanvas(640, 400);
  noStroke();
  textAlign(CENTER);
  them = height / 2;
  serve(1);
}

function serve(side) {
  ball = { x: width / 2, y: height / 2, vx: 4.5 * side, vy: random(-3, 3) };
}

function draw() {
  background("#131b30");
  const me = mouseY ? constrain(mouseY, 35, height - 35) : ball.y;
  them += constrain(ball.y - them, -3.1, 3.1);
  ball.x += ball.vx;
  ball.y += ball.vy;
  if (ball.y < 8 || ball.y > height - 8) ball.vy *= -1;
  for (const [x, y, side] of [[24, me, 1], [width - 24, them, -1]]) {
    if (abs(ball.x - x) < 14 && abs(ball.y - y) < 43 && ball.vx * side < 0) {
      ball.vx = side * min(9, abs(ball.vx) * 1.05);
      ball.vy = (ball.y - y) * 0.14;
    }
  }
  if (ball.x < -20 || ball.x > width + 20) {
    const mine = ball.x > 0;
    score[mine ? 0 : 1] += 1;
    serve(mine ? -1 : 1);
  }
  fill("#29334d");
  for (let y = 8; y < height; y += 26) rect(width / 2 - 2, y, 4, 14);
  fill("#6b8cf0");
  rect(18, me - 35, 12, 70, 4);
  fill("#dd5566");
  rect(width - 30, them - 35, 12, 70, 4);
  fill("#e0a92e");
  circle(ball.x, ball.y, 16);
  fill("#a3aec4");
  textSize(26);
  text(score[0], width / 2 - 40, 38);
  text(score[1], width / 2 + 40, 38);
}
