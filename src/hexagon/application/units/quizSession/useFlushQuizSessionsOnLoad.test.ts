import { mockLocalStorageAdapter } from '@application/adapters/localStorageAdapter.mock';
import { useFlushQuizSessionsOnLoad } from '@application/units/quizSession/useFlushQuizSessionsOnLoad';
import {
  mockUseQuizSessionFlusher,
  overrideMockUseQuizSessionFlusher,
} from '@application/units/quizSession/useQuizSessionFlusher.mock';
import { renderHook } from '@testing-library/react';
import { overrideAuthAndAppUser } from '@testing/utils/overrideAuthAndAppUser';
import { getAuthUserFromEmail } from 'mocks/data/serverlike/userTable';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@application/units/quizSession/useQuizSessionFlusher', () => ({
  useQuizSessionFlusher: vi.fn(() => mockUseQuizSessionFlusher),
}));

const flush = mockUseQuizSessionFlusher.flush;

function setVisibility(state: 'hidden' | 'visible') {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => state,
  });
}

function signInAs(
  email: Parameters<typeof getAuthUserFromEmail>[0],
  extra: {
    isStudent?: boolean;
    isLimited?: boolean;
    isAuthenticated?: boolean;
  } = { isStudent: true },
  isOwnUser = true,
) {
  overrideAuthAndAppUser(
    { authUser: getAuthUserFromEmail(email)!, isAuthenticated: true, ...extra },
    { isOwnUser },
  );
}

describe('useFlushQuizSessionsOnLoad', () => {
  beforeEach(() => {
    overrideMockUseQuizSessionFlusher({});
    setVisibility('visible');
    signInAs('student-lcsp@fake.not');
  });

  describe('on load', () => {
    it('sends leftover sessions once the student is authenticated', () => {
      renderHook(() => useFlushQuizSessionsOnLoad());

      expect(flush).toHaveBeenCalledTimes(1);
    });

    it('sends them for a Limited Student too', () => {
      signInAs('limited@fake.not', { isLimited: true });

      renderHook(() => useFlushQuizSessionsOnLoad());

      expect(flush).toHaveBeenCalledTimes(1);
    });

    it('waits until the user is authenticated', () => {
      signInAs('student-lcsp@fake.not', {
        isStudent: true,
        isAuthenticated: false,
      });

      renderHook(() => useFlushQuizSessionsOnLoad());

      expect(flush).not.toHaveBeenCalled();
    });

    it('sends only once per load, however often it renders', () => {
      const { rerender } = renderHook(() => useFlushQuizSessionsOnLoad());

      rerender();
      rerender();

      expect(flush).toHaveBeenCalledTimes(1);
    });

    it('sends nothing for a Free User', () => {
      signInAs('none-role@fake.not', {});

      renderHook(() => useFlushQuizSessionsOnLoad());

      expect(flush).not.toHaveBeenCalled();
    });

    it('sends nothing for a coach or admin using the app as a student', () => {
      signInAs('admin-empty-role@fake.not', {}, false);

      renderHook(() => useFlushQuizSessionsOnLoad());

      expect(flush).not.toHaveBeenCalled();
    });
  });

  describe('a membership that ended', () => {
    const CACHE_KEY = 'lcs-quiz-sessions:3';

    it('clears the sessions an earlier membership left behind', () => {
      mockLocalStorageAdapter.setItem(CACHE_KEY, [{ id: 'left-behind' }]);
      signInAs('none-role@fake.not', {});

      renderHook(() => useFlushQuizSessionsOnLoad());

      expect(mockLocalStorageAdapter.getItem(CACHE_KEY)).toBeNull();
      expect(flush).not.toHaveBeenCalled();
    });

    it('leaves a Student’s sessions alone', () => {
      mockLocalStorageAdapter.setItem('lcs-quiz-sessions:6', [{ id: 'keep' }]);

      renderHook(() => useFlushQuizSessionsOnLoad());

      expect(mockLocalStorageAdapter.getItem('lcs-quiz-sessions:6')).toEqual([
        { id: 'keep' },
      ]);
    });

    it('clears nothing while the user is not signed in', () => {
      mockLocalStorageAdapter.setItem(CACHE_KEY, [{ id: 'left-behind' }]);
      signInAs('none-role@fake.not', { isAuthenticated: false });

      renderHook(() => useFlushQuizSessionsOnLoad());

      expect(mockLocalStorageAdapter.getItem(CACHE_KEY)).toEqual([
        { id: 'left-behind' },
      ]);
    });

    it('clears nothing when a coach or admin is using the app as that user', () => {
      mockLocalStorageAdapter.setItem(CACHE_KEY, [{ id: 'left-behind' }]);
      signInAs('none-role@fake.not', {}, false);

      renderHook(() => useFlushQuizSessionsOnLoad());

      expect(mockLocalStorageAdapter.getItem(CACHE_KEY)).toEqual([
        { id: 'left-behind' },
      ]);
    });
  });

  describe('when the page is hidden or closed', () => {
    it('sends on pagehide', () => {
      renderHook(() => useFlushQuizSessionsOnLoad());
      flush.mockClear();

      window.dispatchEvent(new Event('pagehide'));

      expect(flush).toHaveBeenCalledTimes(1);
    });

    it('sends when the page becomes hidden', () => {
      renderHook(() => useFlushQuizSessionsOnLoad());
      flush.mockClear();

      setVisibility('hidden');
      document.dispatchEvent(new Event('visibilitychange'));

      expect(flush).toHaveBeenCalledTimes(1);
    });

    it('does not send when the page becomes visible again', () => {
      renderHook(() => useFlushQuizSessionsOnLoad());
      flush.mockClear();

      setVisibility('visible');
      document.dispatchEvent(new Event('visibilitychange'));

      expect(flush).not.toHaveBeenCalled();
    });

    it('does not send for a Free User', () => {
      signInAs('none-role@fake.not', {});
      renderHook(() => useFlushQuizSessionsOnLoad());

      window.dispatchEvent(new Event('pagehide'));
      setVisibility('hidden');
      document.dispatchEvent(new Event('visibilitychange'));

      expect(flush).not.toHaveBeenCalled();
    });

    it('stops listening when the app unmounts', () => {
      const { unmount } = renderHook(() => useFlushQuizSessionsOnLoad());
      unmount();
      flush.mockClear();

      window.dispatchEvent(new Event('pagehide'));

      expect(flush).not.toHaveBeenCalled();
    });
  });
});
