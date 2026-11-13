import type { Request } from 'express';

// The OpenAPI validator has already checked that path ids are positive
// integers and that `q` is a short string, so these only convert types.

export function idParam(req: Request, name: string): number {
  return Number(req.params[name]);
}

export function queryParam(req: Request, name: string): string | undefined {
  const value = req.query[name];
  return typeof value === 'string' ? value : undefined;
}
