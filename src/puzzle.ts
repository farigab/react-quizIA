// Offsets from the first square in the top row, in board coordinates.
export const shapes = [
  [0],
  [0, 1],
  [0, 9],
  [0, 1, 2],
  [0, 9, 18],
  [0, 1, 2, 3],
  [0, 9, 18, 27],
  [0, 1, 9, 10],
  [0, 9, 10],
  [0, 1, 10],
  [0, 1, 9],
  [0, 8, 9],
  [0, 1, 2, 10],
  [0, 8, 9, 10],
  [0, 9, 18, 19],
  [0, 1, 2, 9],
  [0, 1, 10, 11],
  [0, 1, 8, 9],
  [0, 9, 18, 19, 20],
  [0, 1, 2, 9, 18],
  [0, 1, 2, 9, 10, 11],
  [0, 1, 2, 3, 4],
  [0, 9, 18, 27, 36],
  [0, 8, 9, 10, 18],
];
export const dx = (offset: number) => ((offset + 4) % 9) - 4;
export const dy = (offset: number) => Math.round(offset / 9);
const nine = Array.from({ length: 9 }, (_, i) => i);
const groups = nine.flatMap((i) => [
  nine.map((j) => 9 * i + j),
  nine.map((j) => 9 * j + i),
  nine.map(
    (j) =>
      27 * Math.floor(i / 3) + 3 * (i % 3) + 9 * Math.floor(j / 3) + (j % 3),
  ),
]);
export type Game = {
  board: number[];
  tray: number[];
  score: number;
  level: number;
};
function deal() {
  return Array.from({ length: 3 }, () =>
    Math.floor(Math.random() * shapes.length),
  );
}
export function fresh(level = 1, score = 0): Game {
  // Leave a gap that the opening pieces can always fill, even on crowded boards.
  const board = Array<number>(81).fill(0);
  const kind = (level - 1) % 3;
  const target = groups[3 * ((level * 5 + 2) % 9) + kind];
  const vertical = kind === 1;
  const count = level < 3 ? 1 : level < 6 ? 2 : 3;
  const patterns =
    kind === 2
      ? count === 2
        ? [
            [3, 3],
            [7, 2],
            [8, 9],
          ]
        : [
            [7, 3, 2],
            [20, 3],
            [4, 4, 4],
            [8, 9, 3],
          ]
      : count === 1
        ? [[3]]
        : count === 2
          ? [
              [2, 4],
              [3, 3],
              [2, 3],
            ]
          : [
              [2, 3, 4],
              [2, 2, 3],
              [3, 3, 2],
              [2, 2, 4],
            ];
  const pattern = patterns[Math.floor(Math.random() * patterns.length)];
  const ids =
    kind === 2 ? pattern : pattern.map((size) => 2 * size - (vertical ? 2 : 3));
  const gap = ids.reduce((n, id) => n + shapes[id].length, 0);
  const start = kind === 2 ? 0 : Math.floor(Math.random() * (10 - gap));
  target.forEach((cell, i) => {
    if (i < start || i >= start + gap) board[cell] = 1 + (i % 3);
  });
  const tray = deal();
  ids.forEach((id, i) => {
    tray[(i + level) % 3] = id;
  });
  const candidates = board.map((_, i) => i).filter((i) => !target.includes(i));
  let extra = Math.min(30, 2 * (level - 1));
  while (extra > 0 && candidates.length) {
    const [i] = candidates.splice(
      Math.floor(Math.random() * candidates.length),
      1,
    );
    board[i] = 1 + Math.floor(Math.random() * 3);
    if (groups.some((g) => g.every((j) => board[j]))) board[i] = 0;
    else extra--;
  }
  return { board, tray, score, level };
}
export function fits(board: number[], id: number, at: number) {
  return (
    at >= 0 &&
    id >= 0 &&
    shapes[id].every(
      (d) => board[at + d] === 0 && (at + d) % 9 === (at % 9) + dx(d),
    )
  );
}
export function playable({ board, tray }: Game) {
  return tray.some((id) => id >= 0 && board.some((_, i) => fits(board, id, i)));
}
export function place(game: Game, slot: number, at: number) {
  const id = game.tray[slot];
  if (!fits(game.board, id, at)) return null;
  const board = game.board.slice();
  for (const d of shapes[id]) board[at + d] = slot + 1;
  const complete = groups.filter((group) => group.every((i) => board[i]));
  for (const i of complete.flat()) board[i] = 0;
  const tray = game.tray.slice();
  tray[slot] = -1;
  const points =
    shapes[id].length +
    10 * complete.length +
    5 * Math.max(0, complete.length - 1);
  return {
    next: complete.length
      ? fresh(game.level + 1, game.score + points)
      : {
          level: game.level,
          board,
          tray: tray.every((i) => i < 0) ? deal() : tray,
          score: game.score + points,
        },
    points,
    cleared: complete.length,
  };
}
