/**
 * Example Goal Maps for Testing
 *
 * Sample maps for testing the API.
 * Format: Strings like "POLYANET", "PURPLE_SOLOON", "RIGHT_COMETH", etc.
 * and null for empty cells.
 */

// Large 30x30 Goal Map
export const largeGoalMap: (string | null)[][] = [
  [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, "RIGHT_COMETH", null, null, null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null, null, null, null, "POLYANET", "PURPLE_SOLOON", null, null, null, null, "POLYANET", "POLYANET", null, null, null, null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null, null, null, null, "POLYANET", "POLYANET", "UP_COMETH", null, null, null, "POLYANET", "BLUE_SOLOON", null, null, null, null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null, "RIGHT_COMETH", null, null, "POLYANET", "RED_SOLOON", null, null, null, null, "POLYANET", "POLYANET", null, null, null, null, null, null, null, null, null, "UP_COMETH", null],
  [null, null, null, "POLYANET", "POLYANET", "POLYANET", "POLYANET", "PURPLE_SOLOON", "POLYANET", "WHITE_SOLOON", "POLYANET", "POLYANET", "WHITE_SOLOON", "POLYANET", "RED_SOLOON", "POLYANET", "POLYANET", "POLYANET", "POLYANET", "RED_SOLOON", null, null, null, null, null, null, null, null, null, null],
  [null, null, null, "POLYANET", "RED_SOLOON", "POLYANET", "WHITE_SOLOON", "PURPLE_SOLOON", "RED_SOLOON", "POLYANET", "BLUE_SOLOON", "BLUE_SOLOON", "PURPLE_SOLOON", "POLYANET", "POLYANET", "POLYANET", "POLYANET", "POLYANET", "POLYANET", "RED_SOLOON", "POLYANET", "RED_SOLOON", null, null, null, null, null, null, null, null],
  [null, null, "DOWN_COMETH", null, null, null, null, "PURPLE_SOLOON", "PURPLE_SOLOON", null, null, null, null, null, null, null, null, null, null, null, null, "POLYANET", "PURPLE_SOLOON", null, null, null, null, null, null, null],
  [null, null, null, null, null, "LEFT_COMETH", null, "POLYANET", "POLYANET", null, null, null, null, null, null, null, null, "LEFT_COMETH", null, null, null, null, "POLYANET", "POLYANET", null, null, null, null, null, null],
  [null, null, null, null, null, null, null, "POLYANET", "PURPLE_SOLOON", null, null, null, null, null, null, null, null, null, null, null, null, "LEFT_COMETH", null, "RED_SOLOON", "POLYANET", null, null, null, null, null],
  [null, null, null, null, null, null, null, "WHITE_SOLOON", "WHITE_SOLOON", null, null, null, null, null, null, null, null, null, null, "LEFT_COMETH", null, null, null, "POLYANET", "PURPLE_SOLOON", null, null, null, null, null],
  [null, null, null, null, null, "DOWN_COMETH", null, "POLYANET", "POLYANET", null, null, null, null, null, null, null, null, null, null, null, null, null, null, "RED_SOLOON", "PURPLE_SOLOON", null, null, null, "RIGHT_COMETH", "DOWN_COMETH"],
  [null, null, null, null, null, null, null, "POLYANET", "RED_SOLOON", null, null, null, null, null, null, null, null, null, null, null, null, null, "POLYANET", "POLYANET", null, null, null, null, null, null],
  [null, null, null, null, null, null, null, "POLYANET", "WHITE_SOLOON", null, null, null, null, null, null, null, null, null, null, null, null, "POLYANET", "POLYANET", null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, "POLYANET", "PURPLE_SOLOON", "POLYANET", "BLUE_SOLOON", "POLYANET", "WHITE_SOLOON", "PURPLE_SOLOON", "POLYANET", "POLYANET", "POLYANET", "POLYANET", "POLYANET", "POLYANET", "WHITE_SOLOON", "POLYANET", null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, "POLYANET", "WHITE_SOLOON", "POLYANET", "POLYANET", "POLYANET", "POLYANET", "POLYANET", "POLYANET", "POLYANET", "RED_SOLOON", "POLYANET", "POLYANET", "RED_SOLOON", "PURPLE_SOLOON", "BLUE_SOLOON", null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, "POLYANET", "POLYANET", null, null, null, null, null, null, null, null, null, null, null, null, "POLYANET", "POLYANET", null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, "POLYANET", "POLYANET", null, null, null, null, null, null, null, null, null, null, null, null, null, "BLUE_SOLOON", "BLUE_SOLOON", null, null, null, null, null, null],
  [null, null, null, null, null, null, null, "POLYANET", "POLYANET", null, null, null, null, null, null, null, null, null, null, null, null, "RIGHT_COMETH", null, "PURPLE_SOLOON", "WHITE_SOLOON", null, null, null, null, null],
  [null, null, null, null, null, null, null, "PURPLE_SOLOON", "BLUE_SOLOON", null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, "POLYANET", "POLYANET", null, null, null, null],
  [null, null, null, null, null, null, null, "POLYANET", "RED_SOLOON", null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, "BLUE_SOLOON", "POLYANET", null, null, null, null],
  [null, null, null, null, "LEFT_COMETH", null, null, "POLYANET", "POLYANET", null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, "POLYANET", "WHITE_SOLOON", null, null, null, null],
  [null, null, null, null, null, null, null, "POLYANET", "RED_SOLOON", null, null, null, null, null, null, null, null, null, null, null, null, null, null, "RED_SOLOON", "POLYANET", "UP_COMETH", null, null, null, null],
  [null, null, null, null, null, null, null, "POLYANET", "POLYANET", null, null, null, null, null, null, null, null, null, null, null, null, null, "POLYANET", "BLUE_SOLOON", null, null, null, null, null, null],
  [null, null, null, null, null, null, null, "POLYANET", "RED_SOLOON", null, null, null, null, null, null, null, null, null, null, null, null, "POLYANET", "POLYANET", null, null, null, null, null, "LEFT_COMETH", null],
  [null, null, null, "POLYANET", "POLYANET", "POLYANET", "POLYANET", "RED_SOLOON", "BLUE_SOLOON", "POLYANET", "POLYANET", "WHITE_SOLOON", "POLYANET", "POLYANET", "POLYANET", "BLUE_SOLOON", "POLYANET", "POLYANET", "POLYANET", "BLUE_SOLOON", "POLYANET", null, null, null, null, null, null, null, null, null],
  [null, null, null, "POLYANET", "RED_SOLOON", "WHITE_SOLOON", "POLYANET", "BLUE_SOLOON", "POLYANET", "PURPLE_SOLOON", "PURPLE_SOLOON", "WHITE_SOLOON", "POLYANET", "POLYANET", "POLYANET", "POLYANET", "POLYANET", "WHITE_SOLOON", "POLYANET", "POLYANET", null, null, null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null, null, null, null, "WHITE_SOLOON", "POLYANET", null, null, null, null, "POLYANET", "POLYANET", null, null, null, null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null, null, null, null, "BLUE_SOLOON", "POLYANET", null, null, null, null, "POLYANET", "BLUE_SOLOON", null, null, null, null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null, null, "UP_COMETH", null, "POLYANET", "POLYANET", null, null, null, null, "RED_SOLOON", "POLYANET", null, null, null, null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, "UP_COMETH", null, null, null, null, null, null, null, null, null, null, null, null],
];

// Simple 3x3 Map
export const simpleGoalMap: (string | null)[][] = [
  ['POLYANET', 'BLUE_SOLOON', null],
  [null, 'UP_COMETH', null],
  [null, null, 'RED_SOLOON'],
];

// Medium 5x5 Map
export const mediumGoalMap: (string | null)[][] = [
  ['POLYANET', 'BLUE_SOLOON', null, 'RIGHT_COMETH', null],
  [null, null, 'POLYANET', null, 'PURPLE_SOLOON'],
  ['WHITE_SOLOON', 'DOWN_COMETH', null, 'BLUE_SOLOON', null],
  [null, null, 'LEFT_COMETH', null, 'WHITE_SOLOON'],
  ['RED_SOLOON', 'UP_COMETH', null, null, 'PURPLE_SOLOON'],
];

// Checkerboard 5x5 Pattern
export const checkerboardMap: (string | null)[][] = [
  ['POLYANET', null, 'POLYANET', null, 'POLYANET'],
  [null, 'BLUE_SOLOON', null, 'RED_SOLOON', null],
  ['POLYANET', null, 'POLYANET', null, 'POLYANET'],
  [null, 'PURPLE_SOLOON', null, 'WHITE_SOLOON', null],
  ['POLYANET', null, 'POLYANET', null, 'POLYANET'],
];

// Cross 5x5 Pattern
export const crossMap: (string | null)[][] = [
  [null, null, 'POLYANET', null, null],
  [null, 'BLUE_SOLOON', null, 'RED_SOLOON', null],
  ['POLYANET', null, 'DOWN_COMETH', null, 'POLYANET'],
  [null, 'PURPLE_SOLOON', null, 'WHITE_SOLOON', null],
  [null, null, 'POLYANET', null, null],
];

// Spiral 5x5 Pattern
export const spiralMap: (string | null)[][] = [
  ['POLYANET', 'BLUE_SOLOON', 'RED_SOLOON', 'PURPLE_SOLOON', 'POLYANET'],
  ['DOWN_COMETH', null, null, null, 'UP_COMETH'],
  ['WHITE_SOLOON', null, 'POLYANET', null, 'BLUE_SOLOON'],
  ['UP_COMETH', null, null, null, 'DOWN_COMETH'],
  ['POLYANET', 'PURPLE_SOLOON', 'WHITE_SOLOON', 'RED_SOLOON', 'POLYANET'],
];

/**
 * Helper: print a map to console.
 */
export function printMap(map: (string | null)[][]): void {
  console.log('\n' + '='.repeat(60));
  map.forEach((row, i) => {
    const displayRow = row.map(cell => cell || null).join(' | ');
    console.log(`Row ${String(i).padStart(2, '0')}: ${displayRow}`);
  });
  console.log('='.repeat(60) + '\n');
}

/**
 * Helper: count objects in a map.
 */
export function countObjects(map: (string | null)[][]): {
  polyanets: number;
  soloons: number;
  comeths: number;
  total: number;
} {
  let polyanets = 0;
  let soloons = 0;
  let comeths = 0;

  map.forEach((row) => {
    row.forEach((cell) => {
      if (!cell || cell === null) return;
      if (cell.includes('POLYANET')) polyanets++;
      if (cell.includes('SOLOON')) soloons++;
      if (cell.includes('COMETH')) comeths++;
    });
  });

  return { polyanets, soloons, comeths, total: polyanets + soloons + comeths };
}

/**
 * Convert an empty map using goal map values.
 * Keeps null for empty cells and copies goal values.
 */
export function compileEmptyMapWithGoal(
  emptyMap: (string | null)[][],
  goalMap: (string | null)[][]
): (string | null)[][] {
  const compiledMap: (string | null)[][] = [];

  for (let row = 0; row < emptyMap.length; row++) {
    const compiledRow: (string | null)[] = [];
    for (let col = 0; col < emptyMap[row].length; col++) {
      const goalCell = goalMap[row] && goalMap[row][col];
      compiledRow.push(goalCell || null);
    }
    compiledMap.push(compiledRow);
  }

  return compiledMap;
}

/**
 * Create an empty map (30x30 filled with nulls).
 */
export function createEmptyMap(rows: number = 30, cols: number = 30): (string | null)[][] {
  return Array(rows)
    .fill(null)
    .map(() => Array(cols).fill(null));
}
