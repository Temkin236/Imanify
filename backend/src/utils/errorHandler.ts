import { NextFunction, Request, Response } from 'express';
import { ApiResponse } from '../types.js';
import { AppError } from './errors.js';

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    } as ApiResponse<null>);
    return;
  }

  // body-parser reports malformed or oversized JSON with a 4xx status.
  const status = (error as { status?: number } | null)?.status;
  if (status && status >= 400 && status < 500) {
    res.status(status).json({
      success: false,
      error: 'The request could not be read',
      timestamp: new Date().toISOString()
    } as ApiResponse<null>);
    return;
  }

  console.error('[Server] Unhandled error:', error);
  const message =
    process.env.NODE_ENV !== 'production' && error instanceof Error ? error.message : 'Internal server error';
  res.status(500).json({
    success: false,
    error: message,
    timestamp: new Date().toISOString()
  } as ApiResponse<null>);
}
