/**
 * The message the API sent with a failed request, which it puts in the
 * response body as `{ error: string }`. Falls back to the error's own
 * message, then to `fallback`.
 */
export function apiErrorMessage(error: unknown, fallback: string): string {
  const fromBody = readBodyError(error);
  if (fromBody !== null) {
    return fromBody;
  }
  if (error instanceof Error && error.message.trim() !== '') {
    return error.message;
  }
  return fallback;
}

function readBodyError(error: unknown): string | null {
  if (typeof error !== 'object' || error === null || !('response' in error)) {
    return null;
  }
  const { response } = error;
  if (typeof response !== 'object' || response === null) {
    return null;
  }
  if (!('data' in response)) {
    return null;
  }
  const { data } = response;
  if (typeof data !== 'object' || data === null || !('error' in data)) {
    return null;
  }
  const { error: message } = data;
  return typeof message === 'string' && message.trim() !== '' ? message : null;
}
