import { colorName, rankColors } from './imageColors';

// 20x20 image: `paint(x, y)` returns [r, g, b] or [r, g, b, a]
const rank = (paint) => {
  const data = [];
  for (let y = 0; y < 20; y += 1) {
    for (let x = 0; x < 20; x += 1) {
      const [r, g, b, a = 255] = paint(x, y);
      data.push(r, g, b, a);
    }
  }
  return rankColors(Uint8ClampedArray.from(data), 20, 20);
};
const inside = (x, y) => x >= 5 && x < 15 && y >= 5 && y < 15;
const WHITE = [250, 250, 250];
const BLUE = [30, 70, 200];
const RED = [210, 30, 30];

test('names common colors', () => {
  expect(colorName(...RED)).toBe('Red');
  expect(colorName(...BLUE)).toBe('Blue');
  expect(colorName(212, 175, 55)).toBe('Gold');
  expect(colorName(64, 224, 208)).toBe('Turquoise');
  expect(colorName(10, 10, 10)).toBe('Black');
  expect(colorName(...WHITE)).toBe('White');
});

test('ranks by frequency and ignores the background', () => {
  expect(rank((x, y) => (inside(x, y) ? (x < 12 ? BLUE : RED) : WHITE))).toEqual(['Blue', 'Red']);
});

test('ignores background showing through a loop', () => {
  const hole = (x, y) => x >= 7 && x < 13 && y >= 7 && y < 13;
  expect(rank((x, y) => (inside(x, y) && !hole(x, y) ? RED : WHITE))).toEqual(['Red']);
});

test('ignores transparent pixels', () => {
  expect(rank((x, y) => (inside(x, y) ? BLUE : [0, 0, 0, 0]))).toEqual(['Blue']);
});

test('falls back to the whole image when the product matches the background', () => {
  expect(rank(() => WHITE)).toEqual(['White']);
});

test('ranks a color above its own shaded side', () => {
  const MAROON = [110, 15, 15];
  expect(rank((x, y) => (inside(x, y) ? (x < 8 ? RED : MAROON) : WHITE))).toEqual(['Red', 'Maroon']);
  expect(rank((x, y) => (inside(x, y) ? MAROON : WHITE))).toEqual(['Maroon']);
});
