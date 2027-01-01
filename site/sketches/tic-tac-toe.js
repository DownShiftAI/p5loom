// You are X. The computer tries every game that could follow, and picks the move that is best even if you play well.
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const S = 110, LEFT_ = 155, TOP_ = 35;
let board = Array(9).fill("");

function setup() {
  createCanvas(640, 400);
  noFill();
}

const winner = (b) => {
  const row = LINES.find(([p, q, r]) => b[p] && b[p] === b[q] && b[p] === b[r]);
  return row ? b[row[0]] : b.every(Boolean) ? "nobody" : null;
};

// Minimax: the value of a board for O, if both sides play as well as they can.
function value(b, turn, depth) {
  const won = winner(b);
  if (won) return won === "O" ? 10 - depth : won === "X" ? depth - 10 : 0;
  const all = b.flatMap((v, i) => (v ? [] : [value(b.with(i, turn), turn === "O" ? "X" : "O", depth + 1)]));
  return turn === "O" ? Math.max(...all) : Math.min(...all);
}

function draw() {
  background("#131b30");
  stroke("#3a4666");
  strokeWeight(4);
  for (const k of [1, 2]) {
    line(LEFT_ + k * S, TOP_, LEFT_ + k * S, TOP_ + 3 * S);
    line(LEFT_, TOP_ + k * S, LEFT_ + 3 * S, TOP_ + k * S);
  }
  strokeWeight(9);
  board.forEach((v, i) => {
    const [x, y] = [LEFT_ + ((i % 3) + 0.5) * S, TOP_ + (floor(i / 3) + 0.5) * S];
    stroke(v === "O" ? "#e0a92e" : "#6b8cf0");
    if (v === "O") circle(x, y, 60);
    if (v === "X") {
      line(x - 28, y - 28, x + 28, y + 28);
      line(x + 28, y - 28, x - 28, y + 28);
    }
  });
  const won = winner(board);
  noStroke();
  fill("#a3aec4");
  text(won ? `${won === "nobody" ? "A draw" : `${won} wins`}. Click to play again.` : "You are X. Click a square.", 14, 24);
  noFill();
}

function mousePressed() {
  if (winner(board)) return void (board = Array(9).fill(""));
  const [x, y] = [floor((mouseX - LEFT_) / S), floor((mouseY - TOP_) / S)];
  if (x < 0 || x > 2 || y < 0 || y > 2 || board[y * 3 + x]) return;
  board[y * 3 + x] = "X";
  if (winner(board)) return;
  const free = board.flatMap((v, i) => (v ? [] : [i]));
  const best = free.map((i) => [value(board.with(i, "O"), "X", 0), i]).sort((a, b) => b[0] - a[0])[0][1];
  board[best] = "O";
}
