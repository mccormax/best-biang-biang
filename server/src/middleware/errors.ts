import { STATUS_CODES } from 'node:http';
import type { ErrorRequestHandler, RequestHandler, Response } from 'express';
import type { components } from '../types/api.gen.js';

export type Problem = components['schemas']['Problem'];

/**
 * Sends an RFC 9457 Problem response. The HTTP status code is authoritative;
 * `status` in the body is an advisory copy.
 */
export function sendProblem(res: Response, status: number, detail: string) {
  const problem: Problem = {
    title: STATUS_CODES[status] ?? 'Error',
    status,
    detail,
  };
  // Set the media type first: res.json() keeps an existing Content-Type.
  res.status(status).type('application/problem+json').json(problem);
}

/** The HTTP status carried by an error (body parser, OpenAPI validator), if any. */
function statusOf(err: unknown): number | undefined {
  if (typeof err !== 'object' || err === null) return undefined;
  const { status, statusCode } = err as {
    status?: unknown;
    statusCode?: unknown;
  };
  const value = typeof status === 'number' ? status : statusCode;
  return typeof value === 'number' && value >= 400 && value <= 599
    ? value
    : undefined;
}

/**
 * Reached when no route handled an /api request. Requests for paths that are
 * not in the contract are rejected earlier by the OpenAPI validator, so this
 * mainly covers operations the contract defines but the server doesn't yet.
 */
export const unhandledApiRequest: RequestHandler = (req, res) => {
  // The OpenAPI validator sets `req.openapi` when the request matches the contract.
  if ((req as { openapi?: unknown }).openapi) {
    sendProblem(
      res,
      501,
      `${req.method} ${req.originalUrl} is defined in the API contract but not implemented yet.`,
    );
    return;
  }
  sendProblem(res, 404, `No resource found at ${req.originalUrl}.`);
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const status = statusOf(err);

  // Client errors: safe to explain what was wrong with the request.
  if (status !== undefined && status < 500) {
    const detail =
      (err as { type?: unknown }).type === 'entity.parse.failed'
        ? 'Request body is not valid JSON.'
        : err instanceof Error
          ? err.message
          : (STATUS_CODES[status] ?? 'Bad request.');
    sendProblem(res, status, detail);
    return;
  }

  // Server errors (including responses that violate the contract): log the
  // details, but never expose them to the client.
  console.error(err);
  sendProblem(res, 500, 'An unexpected error occurred.');
};
