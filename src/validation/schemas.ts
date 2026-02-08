import { z } from 'zod';

// --- Celestial Object Schemas ---

export const createPolyanetSchema = {
  body: z.object({
    candidateId: z.string().min(1, 'candidateId is required'),
    row: z.number({ message: 'row must be a number' }).int().min(0),
    column: z.number({ message: 'column must be a number' }).int().min(0),
  }),
};

export const createSoloonSchema = {
  body: z.object({
    candidateId: z.string().min(1, 'candidateId is required'),
    row: z.number({ message: 'row must be a number' }).int().min(0),
    column: z.number({ message: 'column must be a number' }).int().min(0),
    color: z.enum(['blue', 'red', 'purple', 'white'], {
      message: 'Invalid color. Must be one of: blue, red, purple, white',
    }),
  }),
};

export const createComethSchema = {
  body: z.object({
    candidateId: z.string().min(1, 'candidateId is required'),
    row: z.number({ message: 'row must be a number' }).int().min(0),
    column: z.number({ message: 'column must be a number' }).int().min(0),
    direction: z.enum(['up', 'down', 'left', 'right'], {
      message: 'Invalid direction. Must be one of: up, down, left, right',
    }),
  }),
};

export const deleteObjectSchema = {
  query: z.object({
    candidateId: z.string().min(1, 'candidateId is required'),
    row: z.coerce.number({ message: 'row must be a number' }).int().min(0),
    column: z.coerce.number({ message: 'column must be a number' }).int().min(0),
  }),
};

// --- Build Schema ---

export const buildSchema = {
  query: z.object({
    candidateId: z.string().min(1, 'candidateId is required'),
  }),
};

// --- Map Schema ---

export const getGoalMapSchema = {
  params: z.object({
    candidateId: z.string().min(1, 'candidateId is required'),
  }),
};
