import axios, { AxiosInstance } from 'axios';
import {
  CreatePolyanetRequest,
  CreateSoloonRequest,
  CreateComethRequest,
  DeleteObjectRequest,
  ApiResponse,
  CelestialObjectType,
  GoalMap,
  CurrentMap,
  IOnyzeVerseClient,
} from '../models/types';
import { config } from '../config';
import { logger } from '../utils/logger';

/**
 * OnyzeVerseClient - Communicates with the OnyzeVerse API.
 * Implements IOnyzeVerseClient for dependency inversion.
 */
export class OnyzeVerseClient implements IOnyzeVerseClient {
  private client: AxiosInstance;

  constructor(baseURL: string = config.onyzeVerseBaseURL) {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
    });
  }

  async createPolyanet(request: CreatePolyanetRequest): Promise<ApiResponse> {
    try {
      await this.client.post('/api/polyanets', {
        userId: request.candidateId,
        row: request.row,
        column: request.column,
      });
      return { success: true, message: `POLYanet created at (${request.row}, ${request.column})` };
    } catch (error) {
      return this.handleError(error, 'POLYanet');
    }
  }

  async createSoloon(request: CreateSoloonRequest): Promise<ApiResponse> {
    try {
      await this.client.post('/api/soloons', {
        userId: request.candidateId,
        row: request.row,
        column: request.column,
        color: request.color,
      });
      return { success: true, message: `SOLoon (${request.color}) created at (${request.row}, ${request.column})` };
    } catch (error) {
      return this.handleError(error, 'SOLoon');
    }
  }

  async createCometh(request: CreateComethRequest): Promise<ApiResponse> {
    try {
      await this.client.post('/api/comeths', {
        userId: request.candidateId,
        row: request.row,
        column: request.column,
        direction: request.direction,
      });
      return { success: true, message: `comETH (${request.direction}) created at (${request.row}, ${request.column})` };
    } catch (error) {
      return this.handleError(error, 'comETH');
    }
  }

  async deleteObject(request: DeleteObjectRequest, type: CelestialObjectType): Promise<ApiResponse> {
    try {
      await this.client.delete(`/api/${type}`, {
        data: {
          userId: request.candidateId,
          row: request.row,
          column: request.column,
        },
      });
      return { success: true, message: `${type} deleted at (${request.row}, ${request.column})` };
    } catch (error) {
      return this.handleError(error, type);
    }
  }

  /**
   * Fetch the goal map for a candidate.
   * Returns null for 404 (not found). Throws for other errors.
   */
  async getGoalMap(candidateId: string): Promise<GoalMap | null> {
    try {
      const response = await this.client.get(`/api/map/${candidateId}/goal`);
      return response.data.goal;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      logger.error({ err: error, candidateId }, 'Error fetching goal map');
      throw error;
    }
  }

  /**
   * Fetch the current map for a user.
   * Returns null for 404 (not found). Throws for other errors.
   */
  async getMap(candidateId: string): Promise<CurrentMap | null> {
    try {
      const response = await this.client.get(`/api/map/${candidateId}`);
      return response.data?.map?.content || null;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      logger.error({ err: error, candidateId }, 'Error fetching current map');
      throw error;
    }
  }

  /**
   * Structured error handling — extracts HTTP status code for retry logic.
   */
  private handleError(error: unknown, objectType: string): ApiResponse {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const data = error.response?.data;

      let message: string;
      if (data && typeof data === 'object') {
        const errorField = (data as Record<string, unknown>).error;
        const messageField = (data as Record<string, unknown>).message;
        if (typeof errorField === 'string') {
          message = errorField;
        } else if (typeof messageField === 'string') {
          message = messageField;
        } else {
          message = `HTTP ${status || 'unknown'} - ${JSON.stringify(data)}`;
        }
      } else if (typeof data === 'string') {
        message = data;
      } else {
        message = error.message;
      }

      return {
        success: false,
        error: `Failed to create ${objectType}: ${message}`,
        statusCode: status,
      };
    }
    return {
      success: false,
      error: `Unexpected error creating ${objectType}: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}
