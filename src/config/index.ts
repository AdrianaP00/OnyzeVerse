import { z } from 'zod';
import { SoloonColor, ComethDirection } from '../models/types';

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  ONYZEVERSE_BASE_URL: z.string().url().default('https://onyzeverse.vercel.app'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error('Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

/** Single source of truth for valid color values */
export const VALID_COLORS: readonly SoloonColor[] = ['blue', 'red', 'purple', 'white'];

/** Single source of truth for valid direction values */
export const VALID_DIRECTIONS: readonly ComethDirection[] = ['up', 'down', 'left', 'right'];

export const config = {
  port: parsed.data.PORT,
  onyzeVerseBaseURL: parsed.data.ONYZEVERSE_BASE_URL,
  nodeEnv: parsed.data.NODE_ENV,
  logLevel: parsed.data.LOG_LEVEL,
  validColors: VALID_COLORS,
  validDirections: VALID_DIRECTIONS,
} as const;
