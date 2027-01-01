// Each dot has a home in the word. It slows down as it arrives, and it runs away from the pointer.
const dots = [];

function setup() {
  createCanvas(640, 400);
  pixelDensity(1);
  textSize(190);
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  fill(255);
  text("loom", width / 2, height / 2);
  loadPixels();
  for (let y = 0; y < height; y += 7) {
    for (let x = 0; x < width; x += 7) {
      if (pixels[4 * (y * width + x) + 3] > 128) dots.push({ home: createVector(x, y), at: createVector(random(width), random(height)), v: createVector() });
    }
  }
}

function draw() {
  background("#131b30");
  const pointer = createVector(mouseX, mouseY);
  strokeWeight(5);
  for (const d of dots) {
    const way = p5.Vector.sub(d.home, d.at);
    const arrive = way.setMag(min(way.mag() * 0.1, 8)).sub(d.v).limit(0.8);
    d.v.add(arrive);
    const flee = p5.Vector.sub(d.at, pointer);
    if (flee.mag() < 60) d.v.add(flee.setMag(2.5));
    d.at.add(d.v);
    stroke(lerpColor(color("#6b8cf0"), color("#e0a92e"), d.home.x / width));
    point(d.at.x, d.at.y);
  }
}
