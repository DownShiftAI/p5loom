// An L-system rewrites a sentence again and again, then reads it as drawing orders. Click to grow it.
const RULE = "FF+[+F-F-F]-[-F+F+F]"; // replaces every F
let sentence = "F", step = 110;

function setup() {
  createCanvas(640, 400);
  noLoop();
  for (let i = 0; i < 3; i++) grow();
}

function grow() {
  sentence = sentence.replaceAll("F", RULE);
  step *= 0.48;
}

function draw() {
  background("#131b30");
  noStroke();
  fill("#a3aec4");
  text(`${sentence.length.toLocaleString()} orders. Click to rewrite them once more.`, 14, 24);
  translate(width / 2, height);
  stroke(47, 158, 108, 190);
  for (const order of sentence) {
    if (order === "F") {
      line(0, 0, 0, -step);
      translate(0, -step);
    } else if (order === "+") rotate(radians(25));
    else if (order === "-") rotate(radians(-25));
    else if (order === "[") push();
    else pop();
  }
}

function mousePressed() {
  if (sentence.length < 100000) grow();
  else [sentence, step] = ["F", 110];
  redraw();
}
