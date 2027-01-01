// Each cell looks at the three cells above it. There are eight cases, so eight bits, a number to 255, is the whole law.
let rule, row, y;
const S = 3;

function setup() {
  createCanvas(640, 400);
  rule = createSlider(0, 255, 30, 1).parent(createElement("label", "Rule"));
  rule.input(begin);
  begin();
}

function begin() {
  background("#131b30");
  row = new Array(ceil(width / S)).fill(0);
  row[floor(row.length / 2)] = 1;
  y = 0;
}

function draw() {
  noStroke();
  fill("#b070d6");
  for (let k = 0; k < 2 && y < height; k++, y += S) {
    row.forEach((on, i) => on && rect(i * S, y, S, S));
    row = row.map((mid, i) => {
      const left = row[(i - 1 + row.length) % row.length];
      const right = row[(i + 1) % row.length];
      return (rule.value() >> (left * 4 + mid * 2 + right)) & 1;
    });
  }
  fill("#131b30");
  rect(0, 0, 78, 30);
  fill("#eef1f8");
  text(`Rule ${rule.value()}`, 14, 20);
}
