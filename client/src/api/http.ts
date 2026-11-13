// Small wrapper around fetch for the API in docs/openapi.yaml. The HTTP
// status code decides success or failure (ARCHITECTURE §6); error bodies
// (Problem JSON) are written for developers and are not shown to users.

/** A request that failed. `status` is 0 when no response arrived. */
export class ApiError extends Error {
  constructor(readonly status: number) {
    super(
      status ? `API request failed with status ${status}` : 'Network error',
    );
    this.name = 'ApiError';
  }
}

export interface ApiResponse<T> {
  status: number;
  data: T;
}

/** Sends a request to `/api{path}` and parses the JSON response. */
export async function request<T>(
  path: string,
  init: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<ApiResponse<T>> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method: init.method ?? 'GET',
      headers:
        init.body === undefined
          ? { Accept: 'application/json' }
          : { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: init.signal,
    });
  } catch (error) {
    // Let callers recognize their own cancellations.
    if (error instanceof DOMException && error.name === 'AbortError')
      throw error;
    throw new ApiError(0);
  }
  if (!response.ok) throw new ApiError(response.status);
  return { status: response.status, data: (await response.json()) as T };
}

export type Failure = 'bad-request' | 'not-found' | 'failed';

/** Groups a request failure into the cases UI.md §4 tells apart. */
export function failureOf(error: unknown): Failure {
  if (error instanceof ApiError && error.status === 400) return 'bad-request';
  if (error instanceof ApiError && error.status === 404) return 'not-found';
  return 'failed';
}

export function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}
