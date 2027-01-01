// A matrix moves the whole plane at once. Its columns say where the two arrows land. The area changes by the determinant.
const SHOWS = [[[1, 0], [0, 1], "nothing"], [[0, 1], [-1, 0], "a quarter turn"], [[1, 0], [1, 1], "a shear"], [[1.6, 0], [0, 0.6], "a stretch"], [[-1, 0], [0, 1], "a mirror"], [[1, 0.5], [0.8, 0.4], "flat: no way back"]];

function setup() {
  createCanvas(640, 400);
}

function draw() {
  background("#131b30");
  const time = frameCount / 150;
  const k = floor(time) % SHOWS.length;
  const t = constrain((time % 1) * 2.2, 0, 1);
  const s = t * t * (3 - 2 * t);
  const [from, to] = [SHOWS[k], SHOWS[(k + 1) % SHOWS.length]];
  const [a, b] = [lerp(from[0][0], to[0][0], s), lerp(from[0][1], to[0][1], s)];
  const [c, d] = [lerp(from[1][0], to[1][0], s), lerp(from[1][1], to[1][1], s)];
  const at = (x, y) => [width / 2 + (x * a + y * c) * 50, height / 2 - (x * b + y * d) * 50];
  strokeWeight(1);
  stroke("#3a4666");
  for (let i = -8; i <= 8; i++) {
    line(...at(i, -8), ...at(i, 8));
    line(...at(-8, i), ...at(8, i));
  }
  noStroke();
  fill(176, 112, 214, 110);
  quad(...at(0, 0), ...at(1, 0), ...at(1, 1), ...at(0, 1));
  strokeWeight(5);
  stroke("#e0a92e");
  line(...at(0, 0), ...at(1, 0));
  stroke("#2a9dbd");
  line(...at(0, 0), ...at(0, 1));
  noStroke();
  fill("#131b30");
  rect(0, 0, 250, 62);
  fill("#eef1f8");
  text(`This matrix does ${to[2]}.`, 14, 24);
  fill("#a3aec4");
  text(`determinant ${nf(a * d - b * c, 1, 2)}`, 14, 46);
}
