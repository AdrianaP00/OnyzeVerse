import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { validate } from '../../src/middlewares/validation.middleware';
import { AppError } from '../../src/utils/app-error';

describe('Validation Middleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: jest.MockedFunction<NextFunction>;

  beforeEach(() => {
    mockReq = {
      body: {},
      query: {},
      params: {},
    };
    mockRes = {};
    mockNext = jest.fn();
  });

  it('should pass through when body validation succeeds', () => {
    const schema = {
      body: z.object({
        name: z.string(),
      }),
    };
    mockReq.body = { name: 'test' };

    validate(schema)(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith();
  });

  it('should call next with AppError on body validation failure', () => {
    const schema = {
      body: z.object({
        name: z.string(),
        age: z.number(),
      }),
    };
    mockReq.body = {};

    validate(schema)(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
    const error = mockNext.mock.calls[0][0] as unknown as AppError;
    expect(error.statusCode).toBe(400);
  });

  it('should validate query parameters', () => {
    const schema = {
      query: z.object({
        candidateId: z.string().min(1),
      }),
    };
    mockReq.query = { candidateId: 'test-id' } as unknown as Request['query'];

    validate(schema)(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith();
  });

  it('should call next with AppError on query validation failure', () => {
    const schema = {
      query: z.object({
        candidateId: z.string().min(1),
      }),
    };
    mockReq.query = {} as Request['query'];

    validate(schema)(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
  });

  it('should validate params', () => {
    const schema = {
      params: z.object({
        id: z.string().min(1),
      }),
    };
    mockReq.params = { id: 'abc123' } as unknown as Request['params'];

    validate(schema)(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith();
  });

  it('should replace body with parsed values (coercion)', () => {
    const schema = {
      body: z.object({
        count: z.coerce.number(),
      }),
    };
    mockReq.body = { count: '42' };

    validate(schema)(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalledWith();
    expect(mockReq.body.count).toBe(42);
  });

  it('should include field path in error message', () => {
    const schema = {
      body: z.object({
        row: z.number(),
      }),
    };
    mockReq.body = { row: 'not-a-number' };

    validate(schema)(mockReq as Request, mockRes as Response, mockNext);

    const error = mockNext.mock.calls[0][0] as unknown as AppError;
    expect(error.message).toContain('row');
  });
});
