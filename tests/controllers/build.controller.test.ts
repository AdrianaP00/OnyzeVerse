import { Request, Response } from 'express';
import { BuildController } from '../../src/controllers/build.controller';
import { IOnyzeVerseClient } from '../../src/models/types';
import { AppError } from '../../src/utils/app-error';

jest.mock('../../src/services/builder.service');

describe('BuildController', () => {
  let controller: BuildController;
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
    controller = new BuildController(mockClient);

    mockRes = {
      json: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis(),
    };
  });

  describe('build', () => {
    it('should throw AppError 404 when goal map is not found', async () => {
      mockClient.getGoalMap.mockResolvedValue(null);

      const mockReq = {
        query: { candidateId: 'test-id' },
      } as unknown as Request;

      await expect(
        controller.build(mockReq, mockRes as Response),
      ).rejects.toThrow(AppError);

      await expect(
        controller.build(mockReq, mockRes as Response),
      ).rejects.toMatchObject({
        statusCode: 404,
        message: 'Could not fetch goal map for the specified candidate',
      });
    });

    it('should throw AppError 400 for invalid goal map structure', async () => {
      mockClient.getGoalMap.mockResolvedValue([
        ['POLYANET', null],
        ['POLYANET'],  // inconsistent row length
      ]);

      const mockReq = {
        query: { candidateId: 'test-id' },
      } as unknown as Request;

      await expect(
        controller.build(mockReq, mockRes as Response),
      ).rejects.toThrow(AppError);

      await expect(
        controller.build(mockReq, mockRes as Response),
      ).rejects.toMatchObject({
        statusCode: 400,
        message: 'Invalid goal map structure',
      });
    });

    it('should propagate unexpected errors', async () => {
      mockClient.getGoalMap.mockRejectedValue(new Error('Network failure'));

      const mockReq = {
        query: { candidateId: 'test-id' },
      } as unknown as Request;

      await expect(
        controller.build(mockReq, mockRes as Response),
      ).rejects.toThrow('Network failure');
    });

    it('should build successfully with valid goal map', async () => {
      const { BuilderService } = require('../../src/services/builder.service');
      const mockBuildResult = {
        success: 5,
        failed: 0,
        totalTime: 1000,
        errors: [],
        stepTimings: [
          { step: 'clearMap', durationMs: 100 },
          { step: 'createPOLYanets', durationMs: 500 },
        ],
      };
      BuilderService.mockImplementation(() => ({
        buildUniverse: jest.fn().mockResolvedValue(mockBuildResult),
      }));

      mockClient.getGoalMap.mockResolvedValue([
        ['POLYANET', null],
        [null, 'POLYANET'],
      ]);

      const mockReq = {
        query: { candidateId: 'test-id' },
      } as unknown as Request;

      await controller.build(mockReq, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          summary: expect.objectContaining({
            created: 5,
            failed: 0,
            stepTimings: expect.arrayContaining([
              expect.objectContaining({ step: 'fetchGoalMap' }),
              expect.objectContaining({ step: 'parseGoalMap' }),
              expect.objectContaining({ step: 'clearMap' }),
            ]),
          }),
        }),
      );
    });
  });
});
