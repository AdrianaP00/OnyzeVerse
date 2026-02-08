import axios from 'axios';
import { OnyzeVerseClient } from '../../src/services/onyzeverse-client.service';

jest.mock('axios');

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('OnyzeVerseClient', () => {
  let client: OnyzeVerseClient;
  let mockAxiosInstance: any;

  beforeEach(() => {
    mockAxiosInstance = {
      post: jest.fn(),
      delete: jest.fn(),
      get: jest.fn(),
    };
    mockedAxios.create.mockReturnValue(mockAxiosInstance as any);
    client = new OnyzeVerseClient('https://test-api.com');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createPolyanet', () => {
    it('should create a polyanet successfully', async () => {
      mockAxiosInstance.post.mockResolvedValue({ data: {} });

      const result = await client.createPolyanet({
        candidateId: 'test-id',
        row: 1,
        column: 2,
      });

      expect(result.success).toBe(true);
      expect(result.message).toContain('POLYanet created at (1, 2)');
      expect(mockAxiosInstance.post).toHaveBeenCalledWith('/api/polyanets', {
        userId: 'test-id',
        row: 1,
        column: 2,
      });
    });

    it('should handle errors when creating a polyanet', async () => {
      const axiosError = {
        isAxiosError: true,
        response: { status: 500, data: { error: 'Server error' } },
        message: 'Request failed',
      };
      mockAxiosInstance.post.mockRejectedValue(axiosError);
      mockedAxios.isAxiosError.mockReturnValue(true);

      const result = await client.createPolyanet({
        candidateId: 'test-id',
        row: 1,
        column: 2,
      });

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.statusCode).toBe(500);
    });
  });

  describe('createSoloon', () => {
    it('should create a soloon with color successfully', async () => {
      mockAxiosInstance.post.mockResolvedValue({ data: {} });

      const result = await client.createSoloon({
        candidateId: 'test-id',
        row: 3,
        column: 4,
        color: 'blue',
      });

      expect(result.success).toBe(true);
      expect(result.message).toContain('SOLoon (blue) created at (3, 4)');
      expect(mockAxiosInstance.post).toHaveBeenCalledWith('/api/soloons', {
        userId: 'test-id',
        row: 3,
        column: 4,
        color: 'blue',
      });
    });

    it('should handle errors when creating a soloon', async () => {
      const axiosError = {
        isAxiosError: true,
        response: { status: 400, data: { message: 'Bad request' } },
        message: 'Request failed',
      };
      mockAxiosInstance.post.mockRejectedValue(axiosError);
      mockedAxios.isAxiosError.mockReturnValue(true);

      const result = await client.createSoloon({
        candidateId: 'test-id',
        row: 3,
        column: 4,
        color: 'blue',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('createCometh', () => {
    it('should create a cometh with direction successfully', async () => {
      mockAxiosInstance.post.mockResolvedValue({ data: {} });

      const result = await client.createCometh({
        candidateId: 'test-id',
        row: 5,
        column: 6,
        direction: 'up',
      });

      expect(result.success).toBe(true);
      expect(result.message).toContain('comETH (up) created at (5, 6)');
      expect(mockAxiosInstance.post).toHaveBeenCalledWith('/api/comeths', {
        userId: 'test-id',
        row: 5,
        column: 6,
        direction: 'up',
      });
    });
  });

  describe('deleteObject', () => {
    it('should delete an object successfully', async () => {
      mockAxiosInstance.delete.mockResolvedValue({ data: {} });

      const result = await client.deleteObject(
        { candidateId: 'test-id', row: 1, column: 2 },
        'polyanets'
      );

      expect(result.success).toBe(true);
      expect(result.message).toContain('polyanets deleted at (1, 2)');
      expect(mockAxiosInstance.delete).toHaveBeenCalledWith('/api/polyanets', {
        data: {
          userId: 'test-id',
          row: 1,
          column: 2,
        },
      });
    });

    it('should handle errors when deleting an object', async () => {
      const axiosError = {
        isAxiosError: true,
        response: { status: 404, data: 'Not found' },
        message: 'Request failed',
      };
      mockAxiosInstance.delete.mockRejectedValue(axiosError);
      mockedAxios.isAxiosError.mockReturnValue(true);

      const result = await client.deleteObject(
        { candidateId: 'test-id', row: 1, column: 2 },
        'polyanets'
      );

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('getGoalMap', () => {
    it('should fetch the goal map successfully', async () => {
      const mockGoalMap = [
        ['POLYANET', null],
        [null, 'BLUE_SOLOON'],
      ];
      mockAxiosInstance.get.mockResolvedValue({ data: { goal: mockGoalMap } });

      const result = await client.getGoalMap('test-id');

      expect(result).toEqual(mockGoalMap);
      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/api/map/test-id/goal');
    });

    it('should return null on 404 error', async () => {
      const axiosError = {
        isAxiosError: true,
        response: { status: 404, data: 'Not found' },
        message: 'Request failed',
      };
      mockAxiosInstance.get.mockRejectedValue(axiosError);
      mockedAxios.isAxiosError.mockReturnValue(true);

      const result = await client.getGoalMap('test-id');

      expect(result).toBeNull();
    });

    it('should throw on non-404 errors', async () => {
      const networkError = new Error('Network error');
      mockAxiosInstance.get.mockRejectedValue(networkError);
      mockedAxios.isAxiosError.mockReturnValue(false);

      await expect(client.getGoalMap('test-id')).rejects.toThrow('Network error');
    });
  });

  describe('getMap', () => {
    it('should fetch the current map successfully', async () => {
      const mockMap = [[null, { type: 0 }], [null, null]];
      mockAxiosInstance.get.mockResolvedValue({
        data: { map: { content: mockMap } },
      });

      const result = await client.getMap('test-id');

      expect(result).toEqual(mockMap);
      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/api/map/test-id');
    });

    it('should return null on 404 error', async () => {
      const axiosError = {
        isAxiosError: true,
        response: { status: 404, data: 'Not found' },
        message: 'Request failed',
      };
      mockAxiosInstance.get.mockRejectedValue(axiosError);
      mockedAxios.isAxiosError.mockReturnValue(true);

      const result = await client.getMap('test-id');

      expect(result).toBeNull();
    });

    it('should throw on non-404 errors', async () => {
      const networkError = new Error('Network error');
      mockAxiosInstance.get.mockRejectedValue(networkError);
      mockedAxios.isAxiosError.mockReturnValue(false);

      await expect(client.getMap('test-id')).rejects.toThrow('Network error');
    });
  });

  describe('error handling', () => {
    it('should handle axios errors with string data', async () => {
      const axiosError = {
        isAxiosError: true,
        response: { status: 400, data: 'Bad request string' },
        message: 'Request failed',
      };
      mockAxiosInstance.post.mockRejectedValue(axiosError);
      mockedAxios.isAxiosError.mockReturnValue(true);

      const result = await client.createPolyanet({
        candidateId: 'test-id',
        row: 0,
        column: 0,
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('Bad request string');
    });

    it('should handle non-axios errors', async () => {
      mockAxiosInstance.post.mockRejectedValue(new Error('Generic error'));
      mockedAxios.isAxiosError.mockReturnValue(false);

      const result = await client.createPolyanet({
        candidateId: 'test-id',
        row: 0,
        column: 0,
      });

      expect(result.success).toBe(false);
      expect(result.error).toContain('Generic error');
    });

    it('should handle rate limiting (429) errors', async () => {
      const axiosError = {
        isAxiosError: true,
        response: { status: 429, data: { error: 'Too Many Requests' } },
        message: 'Request failed',
      };
      mockAxiosInstance.post.mockRejectedValue(axiosError);
      mockedAxios.isAxiosError.mockReturnValue(true);

      const result = await client.createPolyanet({
        candidateId: 'test-id',
        row: 0,
        column: 0,
      });

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.statusCode).toBe(429);
    });
  });
});
