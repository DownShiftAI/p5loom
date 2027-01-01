// Replace the middle third of every side with a bump. The edge grows without end; the area does not.
let depth;

function setup() {
  createCanvas(640, 400);
  depth = createSlider(0, 6, 3, 1).parent(createElement("label", "Steps"));
}

function draw() {
  background("#131b30");
  let edge = [0, 1, 2, 3].map((k) => p5.Vector.fromAngle(-HALF_PI + (k * TWO_PI) / 3, 175).add(width / 2, height / 2 + 15));
  for (let i = 0; i < depth.value(); i++) {
    const next = [edge[0]];
    for (let k = 1; k < edge.length; k++) {
      const [a, b] = [edge[k - 1], edge[k]];
      const third = p5.Vector.sub(b, a).div(3);
      const p = p5.Vector.add(a, third);
      next.push(p, p5.Vector.add(p, third.copy().rotate(-PI / 3)), p5.Vector.sub(b, third), b);
    }
    edge = next;
  }
  stroke("#eef1f8");
  strokeWeight(1.2);
  fill(107, 140, 240, 90);
  beginShape();
  for (const p of edge) vertex(p.x, p.y);
  endShape(CLOSE);
  noStroke();
  fill("#a3aec4");
  text(`${3 * 4 ** depth.value()} sides, ${nf((4 / 3) ** depth.value(), 1, 2)} times the first edge`, 14, 24);
}
