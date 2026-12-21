/**
 * What the Quiz Session flush remembers for the length of a page load, per
 * user. It lives at module level, not in a hook, because several hooks flush
 * the same cache (the App-wide one and every quiz's recorder): one send at a
 * time per user, and one decision, for all of them, to stop after the API
 * refuses a request.
 */
interface UserFlushState {
  /** The send in progress, if any. */
  running: Promise<void> | null;
  /** A flush was asked for mid-send: the running send goes around again. */
  goAgain: boolean;
  /** The API refused a request (4xx): no more sends this page load. */
  suspended: boolean;
}

const states = new Map<number, UserFlushState>();

export function flushStateFor(userRecordId: number): UserFlushState {
  let state = states.get(userRecordId);
  if (!state) {
    state = { running: null, goAgain: false, suspended: false };
    states.set(userRecordId, state);
  }
  return state;
}

/** For tests: forget everything, as a fresh page load would. */
export function resetQuizSessionFlushState(): void {
  states.clear();
}
