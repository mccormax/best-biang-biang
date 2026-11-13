// Errors raised by the services. `status` is the HTTP status the error
// handler sends (middleware/errors.ts); the message becomes the Problem
// `detail`, so it must be safe to show to API clients.

/** The resource named in the URL does not exist. */
export class NotFoundError extends Error {
  readonly status = 404;
}

/** The request is well-formed but breaks a rule the contract can't express. */
export class ValidationError extends Error {
  readonly status = 400;
}
