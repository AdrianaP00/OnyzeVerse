import { MapParserService } from '../../src/services/map-parser.service';

describe('MapParserService', () => {
  describe('parseGoalMap', () => {
    it('should parse POLYANET cells correctly', () => {
      const goalMap: (string | null)[][] = [
        ['POLYANET', null],
        [null, 'POLYANET'],
      ];

      const result = MapParserService.parseGoalMap(goalMap);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({ type: 'polyanet', row: 0, column: 0 });
      expect(result[1]).toEqual({ type: 'polyanet', row: 1, column: 1 });
    });

    it('should parse SOLoon cells with valid colors', () => {
      const goalMap: (string | null)[][] = [
        ['BLUE_SOLOON', 'RED_SOLOON'],
        ['PURPLE_SOLOON', 'WHITE_SOLOON'],
      ];

      const result = MapParserService.parseGoalMap(goalMap);

      expect(result).toHaveLength(4);
      expect(result[0]).toEqual({ type: 'soloon', row: 0, column: 0, color: 'blue' });
      expect(result[1]).toEqual({ type: 'soloon', row: 0, column: 1, color: 'red' });
      expect(result[2]).toEqual({ type: 'soloon', row: 1, column: 0, color: 'purple' });
      expect(result[3]).toEqual({ type: 'soloon', row: 1, column: 1, color: 'white' });
    });

    it('should parse comETH cells with valid directions', () => {
      const goalMap: (string | null)[][] = [
        ['UP_COMETH', 'DOWN_COMETH'],
        ['LEFT_COMETH', 'RIGHT_COMETH'],
      ];

      const result = MapParserService.parseGoalMap(goalMap);

      expect(result).toHaveLength(4);
      expect(result[0]).toEqual({ type: 'cometh', row: 0, column: 0, direction: 'up' });
      expect(result[1]).toEqual({ type: 'cometh', row: 0, column: 1, direction: 'down' });
      expect(result[2]).toEqual({ type: 'cometh', row: 1, column: 0, direction: 'left' });
      expect(result[3]).toEqual({ type: 'cometh', row: 1, column: 1, direction: 'right' });
    });

    it('should skip null cells', () => {
      const goalMap: (string | null)[][] = [
        [null, null],
        [null, 'POLYANET'],
      ];

      const result = MapParserService.parseGoalMap(goalMap);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({ type: 'polyanet', row: 1, column: 1 });
    });

    it('should skip cells with invalid color for SOLoon', () => {
      const goalMap: (string | null)[][] = [
        ['INVALID_SOLOON'],
      ];

      const result = MapParserService.parseGoalMap(goalMap);

      expect(result).toHaveLength(0);
    });

    it('should skip cells with invalid direction for comETH', () => {
      const goalMap: (string | null)[][] = [
        ['DIAGONAL_COMETH'],
      ];

      const result = MapParserService.parseGoalMap(goalMap);

      expect(result).toHaveLength(0);
    });

    it('should skip unknown cell types', () => {
      const goalMap: (string | null)[][] = [
        ['SPACE', 'UNKNOWN_OBJECT'],
      ];

      const result = MapParserService.parseGoalMap(goalMap);

      expect(result).toHaveLength(0);
    });

    it('should parse a mixed map with all object types', () => {
      const goalMap: (string | null)[][] = [
        ['POLYANET', 'BLUE_SOLOON', null],
        [null, 'UP_COMETH', null],
        [null, null, 'RED_SOLOON'],
      ];

      const result = MapParserService.parseGoalMap(goalMap);

      expect(result).toHaveLength(4);
      expect(result).toEqual([
        { type: 'polyanet', row: 0, column: 0 },
        { type: 'soloon', row: 0, column: 1, color: 'blue' },
        { type: 'cometh', row: 1, column: 1, direction: 'up' },
        { type: 'soloon', row: 2, column: 2, color: 'red' },
      ]);
    });

    it('should handle case-insensitive cell values', () => {
      const goalMap: (string | null)[][] = [
        ['polyanet', 'blue_soloon', 'up_cometh'],
      ];

      const result = MapParserService.parseGoalMap(goalMap);

      expect(result).toHaveLength(3);
      expect(result[0].type).toBe('polyanet');
      expect(result[1].type).toBe('soloon');
      expect(result[2].type).toBe('cometh');
    });

    it('should handle empty map', () => {
      const goalMap: (string | null)[][] = [];

      const result = MapParserService.parseGoalMap(goalMap);

      expect(result).toHaveLength(0);
    });
  });

  describe('validateMap', () => {
    it('should return true for a valid rectangular map', () => {
      const goalMap: (string | null)[][] = [
        ['POLYANET', null, null],
        [null, 'POLYANET', null],
        [null, null, 'POLYANET'],
      ];

      expect(MapParserService.validateMap(goalMap)).toBe(true);
    });

    it('should return false for an empty array', () => {
      expect(MapParserService.validateMap([])).toBe(false);
    });

    it('should return false for non-array input', () => {
      expect(MapParserService.validateMap(null as any)).toBe(false);
    });

    it('should return false for inconsistent row lengths', () => {
      const goalMap: (string | null)[][] = [
        ['POLYANET', null],
        ['POLYANET'],
      ];

      expect(MapParserService.validateMap(goalMap)).toBe(false);
    });

    it('should return true for a 1x1 map', () => {
      const goalMap: (string | null)[][] = [['POLYANET']];

      expect(MapParserService.validateMap(goalMap)).toBe(true);
    });
  });

  describe('getMapDimensions', () => {
    it('should return correct dimensions for a 3x3 map', () => {
      const goalMap: (string | null)[][] = [
        [null, null, null],
        [null, null, null],
        [null, null, null],
      ];

      expect(MapParserService.getMapDimensions(goalMap)).toEqual({
        rows: 3,
        columns: 3,
      });
    });

    it('should return correct dimensions for a rectangular map', () => {
      const goalMap: (string | null)[][] = [
        [null, null, null, null],
        [null, null, null, null],
      ];

      expect(MapParserService.getMapDimensions(goalMap)).toEqual({
        rows: 2,
        columns: 4,
      });
    });

    it('should handle empty map', () => {
      expect(MapParserService.getMapDimensions([])).toEqual({
        rows: 0,
        columns: 0,
      });
    });
  });

  describe('printMap', () => {
    it('should format map as readable string', () => {
      const goalMap: (string | null)[][] = [
        ['POLYANET', null],
        [null, 'BLUE_SOLOON'],
      ];

      const result = MapParserService.printMap(goalMap);

      expect(result).toContain('POLYANET');
      expect(result).toContain('BLUE_SOLOON');
      expect(result).toContain('|');
    });
  });

  describe('parseCurrentMap', () => {
    it('should parse numeric type objects from current map', () => {
      const currentMap = [
        [{ type: 0 }, null],
        [null, { type: 1 }],
      ];

      const result = MapParserService.parseCurrentMap(currentMap);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({ row: 0, column: 0, type: 'polyanets' });
      expect(result[1]).toEqual({ row: 1, column: 1, type: 'soloons' });
    });

    it('should handle all three object types', () => {
      const currentMap = [
        [{ type: 0 }, { type: 1 }, { type: 2 }],
      ];

      const result = MapParserService.parseCurrentMap(currentMap);

      expect(result).toHaveLength(3);
      expect(result[0].type).toBe('polyanets');
      expect(result[1].type).toBe('soloons');
      expect(result[2].type).toBe('comeths');
    });

    it('should skip null cells', () => {
      const currentMap = [
        [null, null],
        [null, { type: 0 }],
      ];

      const result = MapParserService.parseCurrentMap(currentMap);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({ row: 1, column: 1, type: 'polyanets' });
    });

    it('should handle empty map', () => {
      const result = MapParserService.parseCurrentMap([]);

      expect(result).toHaveLength(0);
    });

    it('should handle all-null map', () => {
      const currentMap = [
        [null, null],
        [null, null],
      ];

      const result = MapParserService.parseCurrentMap(currentMap);

      expect(result).toHaveLength(0);
    });
  });
});
