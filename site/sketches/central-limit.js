// Add up a few dice. One die is flat; the sum of many is always a bell, whatever you started with.
let dice, counts;

function setup() {
  createCanvas(640, 400);
  noStroke();
  dice = createSlider(1, 12, 3, 1).parent(createElement("label", "Dice"));
  dice.input(begin);
  begin();
}

function begin() {
  counts = new Array(dice.value() * 6 + 1).fill(0);
}

function draw() {
  const n = dice.value();
  for (let i = 0; i < 40; i++) {
    let sum = 0;
    for (let k = 0; k < n; k++) sum += floor(random(1, 7));
    counts[sum] += 1;
  }
  background("#131b30");
  const total = counts.reduce((a, b) => a + b);
  const shown = counts.slice(n);
  const w = (width - 40) / shown.length;
  const tall = max(shown);
  fill("#6b8cf0");
  shown.forEach((c, i) => rect(20 + i * w, height - 30 - (c / tall) * 300, w - 2, (c / tall) * 300));
  const [mean, spread] = [n * 3.5, sqrt((n * 35) / 12)];
  noFill();
  stroke("#e0a92e");
  strokeWeight(3);
  beginShape();
  for (let v = n - 0.5; v <= 6 * n + 0.5; v += 0.1) {
    const p = exp(-((v - mean) ** 2) / (2 * spread * spread)) / (spread * sqrt(TWO_PI));
    vertex(20 + (v - n + 0.5) * w, height - 30 - ((p * total) / tall) * 300);
  }
  endShape();
  noStroke();
  fill("#eef1f8");
  text(`${total.toLocaleString()} throws of ${n} ${n === 1 ? "die" : "dice"}`, 14, 24);
  fill("#a3aec4");
  textAlign(CENTER);
  shown.forEach((_, i) => (shown.length < 40 || i % 5 === 0) && text(i + n, 20 + (i + 0.5) * w, height - 12));
  textAlign(LEFT);
}
