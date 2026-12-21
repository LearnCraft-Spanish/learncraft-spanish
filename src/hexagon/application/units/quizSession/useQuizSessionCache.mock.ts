import type { UseQuizSessionCacheReturn } from '@application/units/quizSession/useQuizSessionCache';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';
import { vi } from 'vitest';

const defaultMockUseQuizSessionCache: UseQuizSessionCacheReturn = {
  readSessions: vi.fn<UseQuizSessionCacheReturn['readSessions']>(() => []),
  writeSessions: vi.fn<UseQuizSessionCacheReturn['writeSessions']>(),
  upsertSession: vi.fn<UseQuizSessionCacheReturn['upsertSession']>(),
  removeSession: vi.fn<UseQuizSessionCacheReturn['removeSession']>(),
  clearSessions: vi.fn<UseQuizSessionCacheReturn['clearSessions']>(),
};

export const {
  mock: mockUseQuizSessionCache,
  override: overrideMockUseQuizSessionCache,
  reset: resetMockUseQuizSessionCache,
} = createOverrideableMock<UseQuizSessionCacheReturn>(
  defaultMockUseQuizSessionCache,
);

export default mockUseQuizSessionCache;
