// Each part points at the next one and is pulled along. Give only the place of the hand; the arm works out the rest.
const arms = [[130, 400], [320, 400], [510, 400]].map(([x, y]) => ({ x, y, parts: Array.from({ length: 14 }, () => ({ x, y, angle: 0 })) }));
const LEN = 27;

function setup() {
  createCanvas(640, 400);
}

function draw() {
  background("#131b30");
  const goal = mouseX || mouseY ? { x: mouseX, y: mouseY } : { x: 320 + 210 * sin(frameCount * 0.03), y: 170 + 100 * sin(frameCount * 0.047) };
  for (const arm of arms) {
    let to = goal;
    for (let i = arm.parts.length - 1; i >= 0; i--) {
      const p = arm.parts[i];
      p.angle = atan2(to.y - p.y, to.x - p.x);
      p.x = to.x - LEN * cos(p.angle);
      p.y = to.y - LEN * sin(p.angle);
      to = p;
    }
    let from = arm; // now hold the shoulder in place, and work back to the hand
    arm.parts.forEach((p, i) => {
      p.x = from.x;
      p.y = from.y;
      from = { x: p.x + LEN * cos(p.angle), y: p.y + LEN * sin(p.angle) };
      stroke(lerpColor(color("#6b8cf0"), color("#e0a92e"), i / arm.parts.length));
      strokeWeight(16 - i);
      line(p.x, p.y, from.x, from.y);
    });
  }
}
