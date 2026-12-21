import { mockLocalStorageAdapter } from '@application/adapters/localStorageAdapter.mock';
import { useQuizSessionCache } from '@application/units/quizSession/useQuizSessionCache';
import { renderHook } from '@testing-library/react';
import {
  createMockQuizSession,
  createMockQuizSessionList,
} from '@testing/factories/quizSessionFactory';
import { describe, expect, it, vi } from 'vitest';

const KEY = 'lcs-quiz-sessions:6';
const OTHER_KEY = 'lcs-quiz-sessions:7';

describe('useQuizSessionCache', () => {
  it('reads what is stored for this user', () => {
    const sessions = createMockQuizSessionList(2);
    mockLocalStorageAdapter.setItem(KEY, sessions);

    const { result } = renderHook(() => useQuizSessionCache(6));

    expect(result.current.readSessions()).toEqual(sessions);
  });

  it('keeps each user’s sessions apart', () => {
    mockLocalStorageAdapter.setItem(KEY, createMockQuizSessionList(2));
    mockLocalStorageAdapter.setItem(
      'lcs-quiz-sessions:7',
      createMockQuizSessionList(1),
    );

    const { result } = renderHook(() => useQuizSessionCache(7));

    expect(result.current.readSessions()).toHaveLength(1);
  });

  it('adds a session under the user’s key', () => {
    const session = createMockQuizSession();
    const { result } = renderHook(() => useQuizSessionCache(6));

    result.current.upsertSession(session);

    expect(mockLocalStorageAdapter.getItem(KEY)).toEqual([session]);
  });

  it('replaces the cached session with the same id instead of adding another', () => {
    const [first, second] = createMockQuizSessionList(2);
    mockLocalStorageAdapter.setItem(KEY, [first, second]);
    const { result } = renderHook(() => useQuizSessionCache(6));

    result.current.upsertSession({ ...first, furthestCardReached: 9 });

    expect(mockLocalStorageAdapter.getItem(KEY)).toEqual([
      second,
      { ...first, furthestCardReached: 9 },
    ]);
  });

  it('removes a session by id', () => {
    const [first, second] = createMockQuizSessionList(2);
    mockLocalStorageAdapter.setItem(KEY, [first, second]);
    const { result } = renderHook(() => useQuizSessionCache(6));

    result.current.removeSession(first.id);

    expect(mockLocalStorageAdapter.getItem(KEY)).toEqual([second]);
  });

  it('clears everything cached for the user and no one else', () => {
    mockLocalStorageAdapter.setItem(KEY, createMockQuizSessionList(2));
    mockLocalStorageAdapter.setItem(OTHER_KEY, createMockQuizSessionList(1));
    const { result } = renderHook(() => useQuizSessionCache(6));

    result.current.clearSessions();

    expect(mockLocalStorageAdapter.getItem(KEY)).toBeNull();
    expect(mockLocalStorageAdapter.getItem(OTHER_KEY)).not.toBeNull();
  });

  it('reads as empty when there is no user, and writes nothing', () => {
    const { result } = renderHook(() => useQuizSessionCache(null));

    result.current.upsertSession(createMockQuizSession());

    expect(result.current.readSessions()).toEqual([]);
    expect(mockLocalStorageAdapter.setItem).not.toHaveBeenCalled();
  });

  it('reads as empty when the stored value is not a list', () => {
    mockLocalStorageAdapter.setItem(KEY, { not: 'a list' });
    const { result } = renderHook(() => useQuizSessionCache(6));

    expect(result.current.readSessions()).toEqual([]);
  });

  it('reads as empty when storage cannot be read', () => {
    vi.mocked(mockLocalStorageAdapter.getItem).mockImplementation(() => {
      throw new SyntaxError('Unexpected token in JSON');
    });
    const { result } = renderHook(() => useQuizSessionCache(6));

    expect(result.current.readSessions()).toEqual([]);
  });

  it('does not throw when storage is full', () => {
    vi.mocked(mockLocalStorageAdapter.setItem).mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    const { result } = renderHook(() => useQuizSessionCache(6));

    expect(() =>
      result.current.upsertSession(createMockQuizSession()),
    ).not.toThrow();
  });
});
