/**
 * A failed attempt to save Quiz Sessions, as the rest of the app sees it. The
 * infrastructure builds one from whatever its HTTP client threw, so nothing
 * above it needs to know that client.
 */
export interface QuizSessionRequestFailure extends Error {
  /** The HTTP status when the API answered; null when there was no answer. */
  status: number | null;
}

export function createQuizSessionRequestFailure(
  message: string,
  status: number | null,
  cause?: unknown,
): QuizSessionRequestFailure {
  const failure = new Error(message, { cause }) as QuizSessionRequestFailure;
  failure.name = 'QuizSessionRequestFailure';
  failure.status = status;
  return failure;
}

/**
 * True when the API refused the request itself (any 4xx). Sending the same
 * sessions again cannot help, so the app stops trying for the page load.
 */
export function isQuizSessionClientError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('status' in error)) {
    return false;
  }
  const { status } = error;
  return typeof status === 'number' && status >= 400 && status < 500;
}
