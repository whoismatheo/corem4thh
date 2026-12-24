export const ROWS = 19;
const LEDGE = 18;
const BASE = 10;

const random = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const grid = (cols) => Array.from({ length: ROWS }, () => Array(cols).fill(" "));

const put = (layer, row, col, text, opaque = false) => {
  [...text].forEach((char, index) => {
    const column = col + index;
    if ((char === " " && !opaque) || row < 0 || row >= ROWS || column < 0 || column >= layer[0].length) return;
    layer[row][column] = char;
  });
};

export const rows = (layer) => layer.map((line) => line.join(""));

const MOON = [
  "    _.--.",
  "  ,'  .-'",
  " /   /",
  "|   |",
  " \\   \\",
  "  `.  `-.",
  "    `-..-'",
];

export function buildScene(cols) {
  const bg = grid(cols);
  const lit = grid(cols);
  const next = random(11);
  const top = Array(cols).fill(BASE + 1);

  const moonColumn = Math.max(2, Math.floor(cols * 0.8) - 4);
  let x = 0;
  while (x < cols) {
    const width = 6 + Math.floor(next() * 6);
    const boost = Math.max(0, 1 - Math.abs(x / cols - 0.42) * 1.7);
    const underMoon = x + width > moonColumn - 2 && x < moonColumn + 12;
    const height = Math.min(3 + Math.floor(next() * 4 + boost * 3), underMoon ? 3 : 9);
    const roof = BASE - height + 1;
    put(bg, roof, x, "_".repeat(width));
    for (let row = roof + 1; row <= BASE; row++) {
      put(bg, row, x, "|");
      put(bg, row, x + width - 1, "|");
    }
    const style = underMoon ? 1 : next();
    if (style < 0.22) {
      const mid = x + Math.floor(width / 2);
      put(bg, roof - 1, mid, "|");
      put(bg, roof - 2, mid, "|");
      for (let column = mid; column <= mid; column++) top[column] = Math.min(top[column], roof - 2);
    } else if (style < 0.42 && width > 6) {
      put(bg, roof - 1, x + 2, "_".repeat(width - 4));
      put(bg, roof, x + 2, "|");
      put(bg, roof, x + width - 3, "|");
    }
    for (let row = roof + 2; row < BASE; row += 2) {
      for (let column = x + 2; column < x + width - 2; column += 2) {
        if (next() < 0.26) put(lit, row, column, ":");
      }
    }
    for (let column = x; column < Math.min(x + width, cols); column++) top[column] = Math.min(top[column], roof - 1);
    x += width - 1;
  }

  const stars = Math.floor(cols * 0.5);
  for (let index = 0; index < stars; index++) {
    const row = Math.floor(next() * 9);
    const column = Math.floor(next() * cols);
    const char = [".", ".", ".", "'", "*", "+"][Math.floor(next() * 6)];
    const nearMoon = column >= moonColumn - 3 && column <= moonColumn + 12 && row <= 8;
    if (!nearMoon && row < top[column] - 2 && bg[row][column] === " ") put(bg, row, column, char);
  }

  MOON.forEach((line, index) => put(lit, 1 + index, moonColumn, line));
  put(bg, LEDGE, 0, "=".repeat(cols));
  return { bg, lit };
}

const SIT = [
  " /\\_/\\    ",
  "( o.o )   ",
  " >.^.<    ",
  "  /   \\   ",
  " /     \\_ ",
  "(_/(_)(_)_)",
];

const STAND = [
  " /\\_/\\                ",
  "( o.o )_____________  ",
  " >.^.<              \\ ",
  "  /  \\______________/ ",
  "  |  |        |  |    ",
];

const WALK = [
  [
    " /\\_/\\                ",
    "( o.o )_____________  ",
    " >.^.<              \\ ",
    "  /  \\______________/ ",
    "  /  /        \\  \\    ",
  ],
  [
    " /\\_/\\                ",
    "( o.o )_____________ ,",
    " >.^.<              / ",
    "  /  \\______________/ ",
    "  \\  \\        /  /    ",
  ],
];

export const SPRITE_WIDTH = 22;

export function catSprite(pose, tick = 0) {
  if (pose === "sit") return SIT;
  if (pose === "stand") return STAND;
  return WALK[tick % 2];
}

export function drawCat(cols, sprite, column) {
  const layer = grid(cols);
  const row = LEDGE - sprite.length;
  sprite.forEach((line, index) => put(layer, row + index, Math.round(column), line));
  return rows(layer);
}

export const catColumn = (cols) => Math.max(8, Math.floor(cols * 0.34));
