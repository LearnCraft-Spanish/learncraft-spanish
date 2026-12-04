import { overrideMockQuizSessionAdapter } from '@application/adapters/quizSessionAdapter.mock';
import { useQuizSessionsMutation } from '@application/queries/useQuizSessionsMutation';
import { renderHook } from '@testing-library/react';
import { createMockQuizSessionList } from '@testing/factories/quizSessionFactory';
import { TestQueryClientProvider } from '@testing/providers/TestQueryClientProvider';
import { describe, expect, it, vi } from 'vitest';

// The hexagon setup mocks this hook for every other test. This file needs the
// real one, with the quiz session adapter mocked underneath it.
vi.mock('@application/queries/useQuizSessionsMutation', async () =>
  vi.importActual('@application/queries/useQuizSessionsMutation'),
);

function renderMutation() {
  return renderHook(() => useQuizSessionsMutation(), {
    wrapper: TestQueryClientProvider,
  });
}

describe('useQuizSessionsMutation', () => {
  it('sends the batch through the adapter and resolves with the API’s answer', async () => {
    const sessions = createMockQuizSessionList(2);
    const saveMyQuizSessions = vi.fn().mockResolvedValue({
      saved: [sessions[0].id],
      rejected: [{ id: sessions[1].id, reason: 'bad' }],
    });
    overrideMockQuizSessionAdapter({ saveMyQuizSessions });
    const { result } = renderMutation();

    const answer = await result.current.saveQuizSessions(sessions);

    expect(saveMyQuizSessions).toHaveBeenCalledWith(sessions);
    expect(answer).toEqual({
      saved: [sessions[0].id],
      rejected: [{ id: sessions[1].id, reason: 'bad' }],
    });
  });

  it('rejects when the request fails, so the caller can keep its sessions', async () => {
    overrideMockQuizSessionAdapter({
      saveMyQuizSessions: vi.fn().mockRejectedValue(new Error('Network Error')),
    });
    const { result } = renderMutation();

    await expect(
      result.current.saveQuizSessions(createMockQuizSessionList(1)),
    ).rejects.toThrow('Network Error');
  });
});
