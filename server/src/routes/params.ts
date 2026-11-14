import type { Request } from 'express';

// The OpenAPI validator has already checked that path ids are positive
// integers, `q` is a short string and `limit` is 1 to 50, so these only
// convert types and apply defaults.

/** Default for the contract's `limit` parameter. */
export const DEFAULT_LIMIT = 10;

export function idParam(req: Request, name: string): number {
  return Number(req.params[name]);
}

export function queryParam(req: Request, name: string): string | undefined {
  const value = req.query[name];
  return typeof value === 'string' ? value : undefined;
}

export function limitParam(req: Request): number {
  // A string, or a number if the validator has already coerced it.
  const value = req.query.limit;
  return value === undefined ? DEFAULT_LIMIT : Number(value);
}
