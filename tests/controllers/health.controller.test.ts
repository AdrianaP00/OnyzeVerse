import { Request, Response } from 'express';
import { HealthController } from '../../src/controllers/health.controller';

describe('HealthController', () => {
  describe('check', () => {
    it('should return status OK', () => {
      const controller = new HealthController();
      const req = {} as Request;
      const res = {
        json: jest.fn(),
      } as unknown as Response;

      controller.check(req, res);

      expect(res.json).toHaveBeenCalledWith({
        status: 'OK',
        message: 'OnyzeVerse API is running',
      });
    });
  });
});
