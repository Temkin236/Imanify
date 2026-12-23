import { NextFunction, Request, Response } from 'express';
import { ApiResponse } from '../types.js';
import { AppError } from './errors.js';
import { reportError } from './reportError.js';

/** The route as it is written in the code. The real path can hold ids. */
const routeOf = (req: Request) => (req.route?.path ? `${req.baseUrl}${req.route.path}` : req.baseUrl || 'unknown');

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      error: error.message,
      ...(error.code && { code: error.code }),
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

  const errorId = reportError('server', error, { method: req.method, route: routeOf(req), status: 500 });
  const message =
    process.env.NODE_ENV !== 'production' && error instanceof Error ? error.message : 'Internal server error';
  res.status(500).json({
    success: false,
    error: message,
    errorId,
    timestamp: new Date().toISOString()
  } as ApiResponse<null>);
}
