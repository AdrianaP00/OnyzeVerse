import { Request, Response } from 'express';
import { MapController } from '../../src/controllers/map.controller';
import { OnyzeVerseClient } from '../../src/services/onyzeverse-client.service';
import { AppError } from '../../src/utils/app-error';

jest.mock('../../src/services/onyzeverse-client.service');

describe('MapController', () => {
  let controller: MapController;
  let mockClient: jest.Mocked<OnyzeVerseClient>;
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    mockClient = new OnyzeVerseClient() as jest.Mocked<OnyzeVerseClient>;
    controller = new MapController(mockClient);

    mockRes = {
      json: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis(),
    };
  });

  describe('getGoalMap', () => {
    it('should return goal map when found', async () => {
      const mockGoalMap = [
        ['POLYANET', null],
        [null, 'BLUE_SOLOON'],
      ];
      mockClient.getGoalMap = jest.fn().mockResolvedValue(mockGoalMap);
      mockReq = { params: { candidateId: 'test-id' } } as unknown as Request;

      await controller.getGoalMap(mockReq as Request, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith({ goal: mockGoalMap });
    });

    it('should throw AppError 404 when goal map not found', async () => {
      mockClient.getGoalMap = jest.fn().mockResolvedValue(null);
      mockReq = { params: { candidateId: 'invalid-id' } } as unknown as Request;

      await expect(
        controller.getGoalMap(mockReq as Request, mockRes as Response),
      ).rejects.toThrow(AppError);

      await expect(
        controller.getGoalMap(mockReq as Request, mockRes as Response),
      ).rejects.toMatchObject({ statusCode: 404 });
    });

    it('should propagate unexpected errors', async () => {
      mockClient.getGoalMap = jest.fn().mockRejectedValue(new Error('Server error'));
      mockReq = { params: { candidateId: 'test-id' } } as unknown as Request;

      await expect(
        controller.getGoalMap(mockReq as Request, mockRes as Response),
      ).rejects.toThrow('Server error');
    });
  });
});
