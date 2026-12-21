// Prefix of the localStorage key that holds a user's unconfirmed Quiz Sessions.
// The user's app record id is appended, so users who share a browser keep
// separate caches and no email address is written to storage.
export const QUIZ_SESSIONS_CACHE_KEY_PREFIX = 'lcs-quiz-sessions';

export function quizSessionsCacheKey(userRecordId: number): string {
  return `${QUIZ_SESSIONS_CACHE_KEY_PREFIX}:${userRecordId}`;
}
