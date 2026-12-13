/** 5×7 cell bitmaps for grade letters, drawn on the site's construction grid. */
export const GLYPHS: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.###.'],
};
/** 3×3 modifiers, placed at the upper right of the letter. */
export const MODS: Record<string, string[]> = {
  '+': ['.#.', '###', '.#.'],
  '−': ['...', '###', '...'],
};

export type Cell = { x: number; y: number; on: boolean };

/** Every cell of the construction box for a grade like "A−", in build order (top to bottom, left to right). */
export function gradeCells(letter: string): { cells: Cell[]; cols: number; rows: number } {
  const base = GLYPHS[letter[0]] ?? GLYPHS.A;
  const mod = letter.length > 1 ? MODS[letter.slice(1)] : null;
  const cols = mod ? 9 : 5;
  const rows = 7;
  const cells: Cell[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let on = false;
      if (x < 5) on = base[y][x] === '#';
      else if (mod && x >= 6 && y < 3) on = mod[y][x - 6] === '#';
      cells.push({ x, y, on });
    }
  }
  return { cells, cols, rows };
}
