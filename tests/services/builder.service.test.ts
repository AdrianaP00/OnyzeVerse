import { BuilderService } from '../../src/services/builder.service';
import { IOnyzeVerseClient, Polyanet, Soloon, Cometh } from '../../src/models/types';
import { MapParserService } from '../../src/services/map-parser.service';

jest.mock('../../src/services/map-parser.service');

// Speed up tests by eliminating delays
jest.useFakeTimers();

describe('BuilderService', () => {
  let builder: BuilderService;
  let mockClient: jest.Mocked<IOnyzeVerseClient>;

  beforeEach(() => {
    mockClient = {
      createPolyanet: jest.fn().mockResolvedValue({ success: true, message: 'Created' }),
      createSoloon: jest.fn().mockResolvedValue({ success: true, message: 'Created' }),
      createCometh: jest.fn().mockResolvedValue({ success: true, message: 'Created' }),
      deleteObject: jest.fn().mockResolvedValue({ success: true, message: 'Deleted' }),
      getGoalMap: jest.fn().mockResolvedValue(null),
      getMap: jest.fn().mockResolvedValue(null),
    };

    // Mock parseCurrentMap to return empty by default
    (MapParserService.parseCurrentMap as jest.Mock).mockReturnValue([]);

    builder = new BuilderService('test-candidate', mockClient);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  describe('buildUniverse', () => {
    it('should build all objects successfully', async () => {
      const objects: (Polyanet | Soloon | Cometh)[] = [
        { type: 'polyanet', row: 0, column: 0 },
        { type: 'soloon', row: 1, column: 1, color: 'blue' },
        { type: 'cometh', row: 2, column: 2, direction: 'up' },
      ];

      const resultPromise = builder.buildUniverse(objects);
      await jest.runAllTimersAsync();
      const result = await resultPromise;

      expect(result.success).toBe(3);
      expect(result.failed).toBe(0);
      expect(result.errors).toHaveLength(0);
      expect(mockClient.createPolyanet).toHaveBeenCalledTimes(1);
      expect(mockClient.createSoloon).toHaveBeenCalledTimes(1);
      expect(mockClient.createCometh).toHaveBeenCalledTimes(1);
    });

    it('should handle failures and track them in results', async () => {
      mockClient.createPolyanet.mockResolvedValue({
        success: false,
        error: 'Failed to create',
      });

      const objects: (Polyanet | Soloon | Cometh)[] = [
        { type: 'polyanet', row: 0, column: 0 },
        { type: 'soloon', row: 1, column: 1, color: 'red' },
      ];

      const resultPromise = builder.buildUniverse(objects);
      await jest.runAllTimersAsync();
      const result = await resultPromise;

      expect(result.success).toBe(1); // soloon
      expect(result.failed).toBe(1); // polyanet
      expect(result.errors).toHaveLength(1);
    });

    it('should handle empty objects array', async () => {
      const resultPromise = builder.buildUniverse([]);
      await jest.runAllTimersAsync();
      const result = await resultPromise;

      expect(result.success).toBe(0);
      expect(result.failed).toBe(0);
      expect(result.errors).toHaveLength(0);
    });

    it('should create objects in correct order: polyanets, soloons, comeths', async () => {
      const callOrder: string[] = [];
      mockClient.createPolyanet.mockImplementation(async () => {
        callOrder.push('polyanet');
        return { success: true, message: 'Created' };
      });
      mockClient.createSoloon.mockImplementation(async () => {
        callOrder.push('soloon');
        return { success: true, message: 'Created' };
      });
      mockClient.createCometh.mockImplementation(async () => {
        callOrder.push('cometh');
        return { success: true, message: 'Created' };
      });

      const objects: (Polyanet | Soloon | Cometh)[] = [
        { type: 'cometh', row: 0, column: 0, direction: 'up' },
        { type: 'soloon', row: 1, column: 1, color: 'blue' },
        { type: 'polyanet', row: 2, column: 2 },
      ];

      const resultPromise = builder.buildUniverse(objects);
      await jest.runAllTimersAsync();
      await resultPromise;

      expect(callOrder).toEqual(['polyanet', 'soloon', 'cometh']);
    });

    it('should create multiple objects of same type', async () => {
      const objects: (Polyanet | Soloon | Cometh)[] = [
        { type: 'polyanet', row: 0, column: 0 },
        { type: 'polyanet', row: 1, column: 1 },
        { type: 'polyanet', row: 2, column: 2 },
      ];

      const resultPromise = builder.buildUniverse(objects);
      await jest.runAllTimersAsync();
      const result = await resultPromise;

      expect(result.success).toBe(3);
      expect(mockClient.createPolyanet).toHaveBeenCalledTimes(3);
    });

    it('should retry on retryable status codes', async () => {
      mockClient.createPolyanet
        .mockResolvedValueOnce({ success: false, error: 'Rate limited', statusCode: 429 })
        .mockResolvedValueOnce({ success: true, message: 'Created' });

      const objects: (Polyanet | Soloon | Cometh)[] = [
        { type: 'polyanet', row: 0, column: 0 },
      ];

      const resultPromise = builder.buildUniverse(objects);
      await jest.runAllTimersAsync();
      const result = await resultPromise;

      expect(result.success).toBe(1);
      expect(mockClient.createPolyanet).toHaveBeenCalledTimes(2);
    });

    it('should not retry on non-retryable status codes', async () => {
      mockClient.createPolyanet.mockResolvedValue({
        success: false,
        error: 'Not found',
        statusCode: 404,
      });

      const objects: (Polyanet | Soloon | Cometh)[] = [
        { type: 'polyanet', row: 0, column: 0 },
      ];

      const resultPromise = builder.buildUniverse(objects);
      await jest.runAllTimersAsync();
      const result = await resultPromise;

      expect(result.failed).toBe(1);
      expect(mockClient.createPolyanet).toHaveBeenCalledTimes(1);
    });
  });

  describe('clearMap', () => {
    it('should handle no existing map gracefully', async () => {
      mockClient.getMap.mockResolvedValue(null);

      await builder.clearMap();

      expect(mockClient.deleteObject).not.toHaveBeenCalled();
    });

    it('should delete existing objects from the map', async () => {
      mockClient.getMap.mockResolvedValue([
        [{ type: 0 }, null],
        [null, { type: 1 }],
      ]);
      (MapParserService.parseCurrentMap as jest.Mock).mockReturnValue([
        { row: 0, column: 0, type: 'polyanets' },
        { row: 1, column: 1, type: 'soloons' },
      ]);

      await builder.clearMap();

      expect(mockClient.deleteObject).toHaveBeenCalledTimes(2);
    });

    it('should handle empty map (all nulls)', async () => {
      mockClient.getMap.mockResolvedValue([
        [null, null],
        [null, null],
      ]);
      (MapParserService.parseCurrentMap as jest.Mock).mockReturnValue([]);

      await builder.clearMap();

      expect(mockClient.deleteObject).not.toHaveBeenCalled();
    });

    it('should handle all three object types during clearing', async () => {
      mockClient.getMap.mockResolvedValue([
        [{ type: 0 }, { type: 1 }, { type: 2 }],
      ]);
      (MapParserService.parseCurrentMap as jest.Mock).mockReturnValue([
        { row: 0, column: 0, type: 'polyanets' },
        { row: 0, column: 1, type: 'soloons' },
        { row: 0, column: 2, type: 'comeths' },
      ]);

      await builder.clearMap();

      expect(mockClient.deleteObject).toHaveBeenCalledTimes(3);
    });

    it('should handle errors during clearing without crashing', async () => {
      mockClient.getMap.mockResolvedValue([
        [{ type: 0 }],
      ]);
      (MapParserService.parseCurrentMap as jest.Mock).mockReturnValue([
        { row: 0, column: 0, type: 'polyanets' },
      ]);
      mockClient.deleteObject.mockRejectedValue(new Error('Delete failed'));

      // Should not throw — individual delete errors are caught
      await expect(builder.clearMap()).resolves.not.toThrow();
    });
  });
});
