import {
  SoloonColor,
  ComethDirection,
  Polyanet,
  Soloon,
  Cometh,
  GoalMap,
  CurrentMap,
  CelestialObjectType,
} from '../models/types';
import { VALID_COLORS, VALID_DIRECTIONS } from '../config';

/**
 * MapParserService - Parses goal maps and current maps to identify celestial objects.
 * Supports text notation: POLYANET, COLOR_SOLOON, DIRECTION_COMETH
 */
export class MapParserService {
  /**
   * Parse the goal map and extract all celestial objects to be created.
   */
  static parseGoalMap(goalMap: GoalMap): (Polyanet | Soloon | Cometh)[] {
    const objects: (Polyanet | Soloon | Cometh)[] = [];

    goalMap.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        if (!cell) return;

        const parsed = this.parseCell(cell, rowIndex, colIndex);
        if (parsed) {
          objects.push(parsed);
        }
      });
    });

    return objects;
  }

  /**
   * Parse an individual cell string into a celestial object.
   */
  private static parseCell(cell: string, row: number, column: number): Polyanet | Soloon | Cometh | null {
    const normalized = cell.trim().toUpperCase();
    if (!normalized) return null;

    if (normalized === 'POLYANET') {
      return { type: 'polyanet', row, column };
    }

    if (normalized.endsWith('_SOLOON')) {
      const color = normalized.replace('_SOLOON', '').toLowerCase() as SoloonColor;
      if (!VALID_COLORS.includes(color)) return null;
      return { type: 'soloon', row, column, color };
    }

    if (normalized.endsWith('_COMETH')) {
      const direction = normalized.replace('_COMETH', '').toLowerCase() as ComethDirection;
      if (!VALID_DIRECTIONS.includes(direction)) return null;
      return { type: 'cometh', row, column, direction };
    }

    return null;
  }

  /**
   * Parse the current map into a list of objects to delete.
   * Handles both object format ({type: 0|1|2}) and string fallback.
   */
  static parseCurrentMap(
    currentMap: CurrentMap,
  ): Array<{ row: number; column: number; type: CelestialObjectType }> {
    const objects: Array<{ row: number; column: number; type: CelestialObjectType }> = [];

    const numericTypeMap: Record<number, CelestialObjectType> = {
      0: 'polyanets',
      1: 'soloons',
      2: 'comeths',
    };

    currentMap.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        if (!cell) return;

        if (typeof cell === 'object' && cell !== null && 'type' in cell && typeof cell.type === 'number') {
          const objectType = numericTypeMap[cell.type];
          if (objectType) {
            objects.push({ row: rowIndex, column: colIndex, type: objectType });
          }
        } else if (typeof cell === 'string') {
          const cellUpper = cell.toUpperCase();
          if (cellUpper === 'POLYANET' || cell.includes('\uD83E\uDE90')) {
            objects.push({ row: rowIndex, column: colIndex, type: 'polyanets' });
          } else if (cellUpper.includes('SOLOON') || cell.includes('\uD83C\uDF15')) {
            objects.push({ row: rowIndex, column: colIndex, type: 'soloons' });
          } else if (cellUpper.includes('COMETH') || cell.includes('\u2604\uFE0F')) {
            objects.push({ row: rowIndex, column: colIndex, type: 'comeths' });
          }
        }
      });
    });

    return objects;
  }

  /**
   * Validate if the parsed map is a valid rectangular grid.
   */
  static validateMap(goalMap: GoalMap): boolean {
    if (!Array.isArray(goalMap) || goalMap.length === 0) {
      return false;
    }

    const firstRowLength = goalMap[0].length;
    return goalMap.every((row) => Array.isArray(row) && row.length === firstRowLength);
  }

  /**
   * Get map dimensions.
   */
  static getMapDimensions(goalMap: GoalMap): { rows: number; columns: number } {
    return {
      rows: goalMap.length,
      columns: goalMap.length > 0 ? goalMap[0].length : 0,
    };
  }

  /**
   * Print map in a human-readable format.
   */
  static printMap(goalMap: GoalMap): string {
    return goalMap.map((row) => row.map((cell) => cell || '.').join(' | ')).join('\n');
  }
}
