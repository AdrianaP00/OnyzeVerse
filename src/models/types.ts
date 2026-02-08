// Type definitions for celestial objects and API responses

export type SoloonColor = 'blue' | 'red' | 'purple' | 'white';
export type ComethDirection = 'up' | 'down' | 'left' | 'right';
export type CelestialObjectType = 'polyanets' | 'soloons' | 'comeths';

export interface Coordinate {
  row: number;
  column: number;
}

export interface CelestialObject extends Coordinate {
  type: 'polyanet' | 'soloon' | 'cometh';
}

export interface Polyanet extends CelestialObject {
  type: 'polyanet';
}

export interface Soloon extends CelestialObject {
  type: 'soloon';
  color: SoloonColor;
}

export interface Cometh extends CelestialObject {
  type: 'cometh';
  direction: ComethDirection;
}

// --- Discriminated API Request types ---

export interface CreatePolyanetRequest {
  candidateId: string;
  row: number;
  column: number;
}

export interface CreateSoloonRequest extends CreatePolyanetRequest {
  color: SoloonColor;
}

export interface CreateComethRequest extends CreatePolyanetRequest {
  direction: ComethDirection;
}

export interface DeleteObjectRequest {
  candidateId: string;
  row: number;
  column: number;
}

export interface ApiResponse {
  success: boolean;
  message?: string;
  error?: string;
  statusCode?: number;
}

export interface StepTiming {
  step: string;
  durationMs: number;
}

export interface BuildResult {
  success: number;
  failed: number;
  errors: string[];
  totalTime: number;
  stepTimings: StepTiming[];
}

// --- Goal Map types ---

export type GoalMap = (string | null)[][];

export interface CurrentMapCell {
  type: number;
  [key: string]: unknown;
}

export type CurrentMap = (CurrentMapCell | string | null)[][];

// --- Service Interface ---

export interface IOnyzeVerseClient {
  createPolyanet(request: CreatePolyanetRequest): Promise<ApiResponse>;
  createSoloon(request: CreateSoloonRequest): Promise<ApiResponse>;
  createCometh(request: CreateComethRequest): Promise<ApiResponse>;
  deleteObject(request: DeleteObjectRequest, type: CelestialObjectType): Promise<ApiResponse>;
  getGoalMap(candidateId: string): Promise<GoalMap | null>;
  getMap(candidateId: string): Promise<CurrentMap | null>;
}
