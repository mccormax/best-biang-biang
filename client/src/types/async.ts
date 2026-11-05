/** State of data loaded asynchronously from the API. */
export type AsyncState<T> =
  { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error' };
