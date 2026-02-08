import { Polyanet, Soloon, Cometh, ApiResponse, BuildResult, IOnyzeVerseClient } from '../models/types';
import { OnyzeVerseClient } from './onyzeverse-client.service';
import { MapParserService } from './map-parser.service';
import { logger } from '../utils/logger';

const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);

/**
 * BuilderService - Orchestrates the creation of OnyzeVerse objects.
 * Handles the construction workflow with retry logic and error handling.
 */
export class BuilderService {
  private client: IOnyzeVerseClient;
  private candidateId: string;
  private readonly MAX_RETRIES = 3;
  private readonly RETRY_DELAY = 1000;
  private readonly REQUEST_DELAY = 500;

  constructor(candidateId: string, client?: IOnyzeVerseClient) {
    this.candidateId = candidateId;
    this.client = client || new OnyzeVerseClient();
  }

  /**
   * Delete all existing objects from the map (clean slate).
   * Delegates current-map parsing to MapParserService.
   */
  async clearMap(): Promise<void> {
    logger.info('Clearing existing map...');
    try {
      const currentMap = await this.client.getMap(this.candidateId);
      if (!currentMap) {
        logger.info('No existing map found');
        return;
      }

      const objectsToDelete = MapParserService.parseCurrentMap(currentMap);

      if (objectsToDelete.length === 0) {
        logger.info('Map is already empty');
        return;
      }

      logger.info({ count: objectsToDelete.length }, 'Deleting existing objects');

      for (const obj of objectsToDelete) {
        try {
          await this.client.deleteObject(
            { candidateId: this.candidateId, row: obj.row, column: obj.column },
            obj.type,
          );
          logger.debug({ type: obj.type, row: obj.row, column: obj.column }, 'Deleted object');
        } catch (_error) {
          logger.warn({ type: obj.type, row: obj.row, column: obj.column }, 'Failed to delete object');
        }
      }

      logger.info('Map cleared successfully');
    } catch (error) {
      logger.error({ err: error }, 'Error clearing map');
      throw error;
    }
  }

  /**
   * Build the entire OnyzeVerse by creating all objects in order:
   * POLYanets -> SOLoons -> comETHs
   */
  async buildUniverse(objects: (Polyanet | Soloon | Cometh)[]): Promise<BuildResult> {
    const startTime = Date.now();
    const results: BuildResult = { success: 0, failed: 0, errors: [], totalTime: 0, stepTimings: [] };

    const polyanets = objects.filter((obj): obj is Polyanet => obj.type === 'polyanet');
    const soloons = objects.filter((obj): obj is Soloon => obj.type === 'soloon');
    const comeths = objects.filter((obj): obj is Cometh => obj.type === 'cometh');

    const clearStart = Date.now();
    await this.clearMap();
    results.stepTimings.push({ step: 'clearMap', durationMs: Date.now() - clearStart });

    logger.info(
      { total: objects.length, polyanets: polyanets.length, soloons: soloons.length, comeths: comeths.length },
      'Starting OnyzeVerse construction',
    );

    await this.createBatchTimed(polyanets, 'POLYanet', results);
    await this.createBatchTimed(soloons, 'SOLoon', results);
    await this.createBatchTimed(comeths, 'comETH', results);

    results.totalTime = Date.now() - startTime;
    this.logResults(results);
    return results;
  }

  /**
   * Create a batch of objects with timing tracked.
   */
  private async createBatchTimed(
    objects: (Polyanet | Soloon | Cometh)[],
    label: string,
    results: BuildResult,
  ): Promise<void> {
    if (objects.length === 0) return;
    const stepStart = Date.now();
    await this.createBatch(objects, label, results);
    results.stepTimings.push({ step: `create${label}s`, durationMs: Date.now() - stepStart });
  }

  /**
   * Create a batch of objects of the same type.
   */
  private async createBatch(
    objects: (Polyanet | Soloon | Cometh)[],
    label: string,
    results: BuildResult,
  ): Promise<void> {
    if (objects.length === 0) return;
    logger.info({ count: objects.length, type: label }, `Creating ${label}s...`);

    for (const obj of objects) {
      const description = this.describeObject(obj);
      const response = await this.createWithRetry(
        () => this.dispatchCreate(obj),
        description,
      );
      this.updateResults(response, results);
      await this.delay(this.REQUEST_DELAY);
    }
  }

  /**
   * Dispatch the appropriate create call for a celestial object.
   */
  private dispatchCreate(obj: Polyanet | Soloon | Cometh): Promise<ApiResponse> {
    const base = { candidateId: this.candidateId, row: obj.row, column: obj.column };
    switch (obj.type) {
      case 'polyanet':
        return this.client.createPolyanet(base);
      case 'soloon':
        return this.client.createSoloon({ ...base, color: obj.color });
      case 'cometh':
        return this.client.createCometh({ ...base, direction: obj.direction });
    }
  }

  /**
   * Create a human-readable description of a celestial object.
   */
  private describeObject(obj: Polyanet | Soloon | Cometh): string {
    switch (obj.type) {
      case 'polyanet':
        return `POLYanet at (${obj.row}, ${obj.column})`;
      case 'soloon':
        return `SOLoon (${obj.color}) at (${obj.row}, ${obj.column})`;
      case 'cometh':
        return `comETH (${obj.direction}) at (${obj.row}, ${obj.column})`;
    }
  }

  /**
   * Create an object with retry logic using exponential backoff.
   * Uses structured status codes instead of string matching.
   */
  private async createWithRetry(
    createFn: () => Promise<ApiResponse>,
    description: string,
    attempt = 1,
  ): Promise<ApiResponse> {
    try {
      const response = await createFn();

      if (response.success) {
        logger.debug({ description }, 'Created successfully');
        return response;
      }

      const isRetryable = response.statusCode !== undefined && RETRYABLE_STATUS_CODES.has(response.statusCode);
      if (isRetryable && attempt < this.MAX_RETRIES) {
        const backoffDelay = this.RETRY_DELAY * Math.pow(2, attempt - 1);
        logger.warn({ description, attempt, maxRetries: this.MAX_RETRIES, backoffDelay }, 'Retrying...');
        await this.delay(backoffDelay);
        return this.createWithRetry(createFn, description, attempt + 1);
      }

      logger.error({ description, error: response.error }, 'Failed to create');
      return response;
    } catch (error) {
      if (attempt < this.MAX_RETRIES) {
        const backoffDelay = this.RETRY_DELAY * Math.pow(2, attempt - 1);
        logger.warn({ description, attempt, maxRetries: this.MAX_RETRIES, backoffDelay }, 'Retrying after exception...');
        await this.delay(backoffDelay);
        return this.createWithRetry(createFn, description, attempt + 1);
      }
      const errorMsg = error instanceof Error ? error.message : String(error);
      logger.error({ description, attempts: this.MAX_RETRIES }, 'Failed after all retries');
      return { success: false, error: errorMsg };
    }
  }

  private updateResults(response: ApiResponse, results: BuildResult): void {
    if (response.success) {
      results.success++;
    } else {
      results.failed++;
      if (response.error) {
        results.errors.push(response.error);
      }
    }
  }

  private logResults(results: BuildResult): void {
    const successRate = results.success + results.failed > 0
      ? ((results.success / (results.success + results.failed)) * 100).toFixed(1)
      : '0';

    logger.info(
      {
        created: results.success,
        failed: results.failed,
        totalTimeMs: results.totalTime,
        successRate: `${successRate}%`,
      },
      'OnyzeVerse construction complete',
    );

    if (results.errors.length > 0) {
      logger.warn({ errors: results.errors }, 'Errors encountered during construction');
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
