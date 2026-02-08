import { Request, Response } from 'express';
import { CelestialObjectController } from '../../src/controllers/celestial-object.controller';
import { IOnyzeVerseClient } from '../../src/models/types';

describe('CelestialObjectController', () => {
  let controller: CelestialObjectController;
  let mockClient: jest.Mocked<IOnyzeVerseClient>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    mockClient = {
      createPolyanet: jest.fn(),
      createSoloon: jest.fn(),
      createCometh: jest.fn(),
      deleteObject: jest.fn(),
      getGoalMap: jest.fn(),
      getMap: jest.fn(),
    };
    controller = new CelestialObjectController(mockClient);

    mockRes = {
      json: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis(),
    };
  });

  describe('createPolyanet', () => {
    it('should create a polyanet successfully', async () => {
      mockClient.createPolyanet.mockResolvedValue({
        success: true,
        message: 'POLYanet created at (1, 2)',
      });

      const mockReq = {
        body: { candidateId: 'test-id', row: 1, column: 2 },
      } as Request;

      await controller.createPolyanet(mockReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'POLYanet created at (1, 2)',
      });
    });

    it('should return 400 when client returns failure', async () => {
      mockClient.createPolyanet.mockResolvedValue({
        success: false,
        error: 'Failed',
      });

      const mockReq = {
        body: { candidateId: 'test-id', row: 1, column: 2 },
      } as Request;

      await controller.createPolyanet(mockReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('should return 502 when upstream returns 500+ error', async () => {
      mockClient.createPolyanet.mockResolvedValue({
        success: false,
        error: 'Upstream error',
        statusCode: 500,
      });

      const mockReq = {
        body: { candidateId: 'test-id', row: 1, column: 2 },
      } as Request;

      await controller.createPolyanet(mockReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(502);
    });

    it('should propagate unexpected errors', async () => {
      mockClient.createPolyanet.mockRejectedValue(new Error('Unexpected'));

      const mockReq = {
        body: { candidateId: 'test-id', row: 1, column: 2 },
      } as Request;

      await expect(
        controller.createPolyanet(mockReq, mockRes as Response),
      ).rejects.toThrow('Unexpected');
    });
  });

  describe('createSoloon', () => {
    it('should create a soloon successfully', async () => {
      mockClient.createSoloon.mockResolvedValue({
        success: true,
        message: 'SOLoon (blue) created at (3, 4)',
      });

      const mockReq = {
        body: { candidateId: 'test-id', row: 3, column: 4, color: 'blue' },
      } as Request;

      await controller.createSoloon(mockReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(201);
    });

    it('should return 400 when client returns failure', async () => {
      mockClient.createSoloon.mockResolvedValue({
        success: false,
        error: 'Failed',
      });

      const mockReq = {
        body: { candidateId: 'test-id', row: 3, column: 4, color: 'blue' },
      } as Request;

      await controller.createSoloon(mockReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });
  });

  describe('createCometh', () => {
    it('should create a cometh successfully', async () => {
      mockClient.createCometh.mockResolvedValue({
        success: true,
        message: 'comETH (up) created at (5, 6)',
      });

      const mockReq = {
        body: { candidateId: 'test-id', row: 5, column: 6, direction: 'up' },
      } as Request;

      await controller.createCometh(mockReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(201);
    });

    it('should handle all valid directions', async () => {
      const directions = ['up', 'down', 'left', 'right'] as const;

      for (const direction of directions) {
        mockClient.createCometh.mockResolvedValue({
          success: true,
          message: `comETH (${direction}) created`,
        });

        const mockReq = {
          body: { candidateId: 'test-id', row: 0, column: 0, direction },
        } as Request;

        await controller.createCometh(mockReq, mockRes as Response);

        expect(mockRes.status).toHaveBeenCalledWith(201);
      }
    });
  });

  describe('deleteObject', () => {
    it('should delete a polyanet successfully', async () => {
      mockClient.deleteObject.mockResolvedValue({
        success: true,
        message: 'polyanets deleted at (1, 2)',
      });

      const handler = controller.deleteObject('polyanets');
      const mockReq = {
        query: { candidateId: 'test-id', row: '1', column: '2' },
      } as unknown as Request;

      await handler(mockReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(200);
    });

    it('should return 400 when delete fails', async () => {
      mockClient.deleteObject.mockResolvedValue({
        success: false,
        error: 'Not found',
      });

      const handler = controller.deleteObject('soloons');
      const mockReq = {
        query: { candidateId: 'test-id', row: '1', column: '2' },
      } as unknown as Request;

      await handler(mockReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('should return 502 when upstream returns server error', async () => {
      mockClient.deleteObject.mockResolvedValue({
        success: false,
        error: 'Internal Server Error',
        statusCode: 503,
      });

      const handler = controller.deleteObject('comeths');
      const mockReq = {
        query: { candidateId: 'test-id', row: '1', column: '2' },
      } as unknown as Request;

      await handler(mockReq, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(502);
    });

    it('should propagate unexpected errors', async () => {
      mockClient.deleteObject.mockRejectedValue(new Error('Server error'));

      const handler = controller.deleteObject('comeths');
      const mockReq = {
        query: { candidateId: 'test-id', row: '1', column: '2' },
      } as unknown as Request;

      await expect(handler(mockReq, mockRes as Response)).rejects.toThrow('Server error');
    });
  });
});
