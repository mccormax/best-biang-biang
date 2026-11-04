import type { ErrorRequestHandler, RequestHandler } from 'express';

export type ErrorCode = 'VALIDATION_ERROR' | 'NOT_FOUND' | 'INTERNAL_ERROR';

export function errorBody(code: ErrorCode, message: string) {
  return { error: { code, message } };
}

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json(errorBody('NOT_FOUND', 'Resource not found.'));
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // Malformed JSON request bodies are rejected by express.json().
  if (err?.type === 'entity.parse.failed') {
    res
      .status(400)
      .json(errorBody('VALIDATION_ERROR', 'Request body is not valid JSON.'));
    return;
  }

  console.error(err);
  res
    .status(500)
    .json(errorBody('INTERNAL_ERROR', 'An unexpected error occurred.'));
};
