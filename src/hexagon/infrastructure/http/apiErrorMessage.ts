/**
 * The message lcs-api sent with a failed request, for showing to a person.
 *
 * Reading axios's `error.response.data` is knowledge of the HTTP client and of
 * the API's wire format, so it lives here with the client and not in domain.
 * The API's error handler answers `{ error: { message, code } }` for every
 * ApiError, validation error and auth error. Only the rare "Server response
 * validation failed" 500 answers `{ error: string }`, so that form is read
 * too. When the body has neither, the error's own message is used, then
 * `fallback`.
 */
export function apiErrorMessage(error: unknown, fallback: string): string {
  const fromBody = apiResponseMessage(error);
  if (fromBody !== null) {
    return fromBody;
  }
  if (error instanceof Error && error.message.trim() !== '') {
    return error.message;
  }
  return fallback;
}

/**
 * Only the message the API put in the response body, or null when it sent
 * none. Use this instead of `apiErrorMessage` when the HTTP client's own
 * message ("Request failed with status code 500") is worse than the caller's
 * fallback text.
 */
export function apiResponseMessage(error: unknown): string | null {
  return readBodyMessage(readBody(error));
}

function readBody(error: unknown): unknown {
  if (typeof error !== 'object' || error === null || !('response' in error)) {
    return null;
  }
  const { response } = error;
  if (typeof response !== 'object' || response === null) {
    return null;
  }
  return 'data' in response ? response.data : null;
}

function readBodyMessage(body: unknown): string | null {
  if (typeof body !== 'object' || body === null || !('error' in body)) {
    return null;
  }
  const { error } = body;
  if (typeof error === 'string') {
    return nonBlank(error);
  }
  if (typeof error === 'object' && error !== null && 'message' in error) {
    return nonBlank(error.message);
  }
  return null;
}

function nonBlank(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value : null;
}
