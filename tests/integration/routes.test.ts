import request from 'supertest';
import { createApp } from '../../src/app';
import { OnyzeVerseClient } from '../../src/services/onyzeverse-client.service';
import express from 'express';

jest.mock('../../src/services/onyzeverse-client.service');

describe('API Integration Tests', () => {
  let app: express.Application;

  beforeEach(() => {
    app = createApp();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('GET /health', () => {
    it('should return 200 with status OK', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        status: 'OK',
        message: 'OnyzeVerse API is running',
      });
    });
  });

  describe('POST /api/polyanets', () => {
    it('should return 400 when missing required fields', async () => {
      const response = await request(app)
        .post('/api/polyanets')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    it('should create a polyanet with valid data', async () => {
      OnyzeVerseClient.prototype.createPolyanet = jest.fn().mockResolvedValue({
        success: true,
        message: 'POLYanet created at (1, 2)',
      });

      app = createApp();

      const response = await request(app)
        .post('/api/polyanets')
        .send({ candidateId: 'test-id', row: 1, column: 2 });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /api/soloons', () => {
    it('should return 400 when missing color', async () => {
      const response = await request(app)
        .post('/api/soloons')
        .send({ candidateId: 'test-id', row: 1, column: 2 });

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    it('should return 400 for invalid color', async () => {
      const response = await request(app)
        .post('/api/soloons')
        .send({ candidateId: 'test-id', row: 1, column: 2, color: 'green' });

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    it('should create a soloon with valid data', async () => {
      OnyzeVerseClient.prototype.createSoloon = jest.fn().mockResolvedValue({
        success: true,
        message: 'SOLoon (blue) created at (1, 2)',
      });

      app = createApp();

      const response = await request(app)
        .post('/api/soloons')
        .send({ candidateId: 'test-id', row: 1, column: 2, color: 'blue' });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /api/comeths', () => {
    it('should return 400 when missing direction', async () => {
      const response = await request(app)
        .post('/api/comeths')
        .send({ candidateId: 'test-id', row: 1, column: 2 });

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    it('should return 400 for invalid direction', async () => {
      const response = await request(app)
        .post('/api/comeths')
        .send({ candidateId: 'test-id', row: 1, column: 2, direction: 'diagonal' });

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    it('should create a cometh with valid data', async () => {
      OnyzeVerseClient.prototype.createCometh = jest.fn().mockResolvedValue({
        success: true,
        message: 'comETH (up) created at (1, 2)',
      });

      app = createApp();

      const response = await request(app)
        .post('/api/comeths')
        .send({ candidateId: 'test-id', row: 1, column: 2, direction: 'up' });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });
  });

  describe('DELETE /api/polyanets', () => {
    it('should return 400 when missing required query params', async () => {
      const response = await request(app)
        .delete('/api/polyanets');

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    it('should delete a polyanet with valid query params', async () => {
      OnyzeVerseClient.prototype.deleteObject = jest.fn().mockResolvedValue({
        success: true,
        message: 'polyanets deleted at (1, 2)',
      });

      app = createApp();

      const response = await request(app)
        .delete('/api/polyanets?candidateId=test-id&row=1&column=2');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('DELETE /api/soloons', () => {
    it('should delete a soloon with valid query params', async () => {
      OnyzeVerseClient.prototype.deleteObject = jest.fn().mockResolvedValue({
        success: true,
        message: 'soloons deleted at (3, 4)',
      });

      app = createApp();

      const response = await request(app)
        .delete('/api/soloons?candidateId=test-id&row=3&column=4');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('DELETE /api/comeths', () => {
    it('should delete a cometh with valid query params', async () => {
      OnyzeVerseClient.prototype.deleteObject = jest.fn().mockResolvedValue({
        success: true,
        message: 'comeths deleted at (5, 6)',
      });

      app = createApp();

      const response = await request(app)
        .delete('/api/comeths?candidateId=test-id&row=5&column=6');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('GET /api/map/:candidateId/goal', () => {
    it('should return goal map when found', async () => {
      const mockGoalMap = [['POLYANET', null], [null, 'BLUE_SOLOON']];
      OnyzeVerseClient.prototype.getGoalMap = jest.fn().mockResolvedValue(mockGoalMap);

      app = createApp();

      const response = await request(app).get('/api/map/test-id/goal');

      expect(response.status).toBe(200);
      expect(response.body.goal).toEqual(mockGoalMap);
    });

    it('should return 404 when map not found', async () => {
      OnyzeVerseClient.prototype.getGoalMap = jest.fn().mockResolvedValue(null);

      app = createApp();

      const response = await request(app).get('/api/map/invalid-id/goal');

      expect(response.status).toBe(404);
    });
  });

  describe('POST /api/build', () => {
    it('should return 400 when candidateId is missing', async () => {
      const response = await request(app).post('/api/build');

      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    });

    it('should return 404 when goal map is not found', async () => {
      OnyzeVerseClient.prototype.getGoalMap = jest.fn().mockResolvedValue(null);

      app = createApp();

      const response = await request(app).post('/api/build?candidateId=test-id');

      expect(response.status).toBe(404);
    });
  });

  describe('404 handling', () => {
    it('should return 404 for unknown routes', async () => {
      const response = await request(app).get('/unknown-route');

      expect(response.status).toBe(404);
    });
  });
});
