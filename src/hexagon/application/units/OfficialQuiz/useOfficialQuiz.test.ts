import type { OfficialQuizRecord, QuizGroup } from '@learncraft-spanish/shared';
import { overrideMockOfficialQuizAdapter } from '@application/adapters/officialQuizAdapter.mock';
import { useOfficialQuiz } from '@application/units/OfficialQuiz/useOfficialQuiz';

import { renderHook, waitFor } from '@testing-library/react';
import { createMockExampleWithVocabularyList } from '@testing/factories/exampleFactory';
import {
  createMockOfficialQuizRecord,
  createMockQuizGroup,
} from '@testing/factories/quizFactory';
import { TestQueryClientProvider } from '@testing/providers/TestQueryClientProvider';
import { describe, expect, it } from 'vitest';

const mockQuizRecords: OfficialQuizRecord[] = [];
for (let i = 0; i < 10; i++) {
  mockQuizRecords.push(
    createMockOfficialQuizRecord({
      id: i + 1,
      relatedQuizGroupId: 1,
      quizNumber: i + 1,
      quizTitle: `LCSP ${i + 1}`,
      published: true,
    }),
  );
}

const mockQuizGroups: QuizGroup[] = [
  createMockQuizGroup({
    id: 1,
    name: 'LearnCraft Spanish',
    urlSlug: 'lcsp',
    courseId: 1,
    published: true,
    quizzes: mockQuizRecords,
  }),
];

const mockQuizExample = createMockExampleWithVocabularyList(10);

describe('useOfficialQuiz', () => {
  beforeEach(() => {
    overrideMockOfficialQuizAdapter({
      getOfficialQuizGroups: async () => mockQuizGroups,
      getOfficialQuizExamples: async () => mockQuizExample,
    });
  });

  it('returns examples, loading state, error, and derived quizTitle', async () => {
    const selectedQuizRecord = mockQuizRecords[1];
    const selectedQuizGroup = mockQuizGroups[0];
    // default state already set above
    const { result } = renderHook(
      () =>
        useOfficialQuiz({
          courseCode: selectedQuizGroup.urlSlug,
          quizNumber: selectedQuizRecord.quizNumber,
        }),
      { wrapper: TestQueryClientProvider },
    );

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });
    expect(result.current.quizExamples?.length).toEqual(10);
    expect(result.current.quizTitle).toBe(selectedQuizRecord.quizTitle);
  });

  it('returns the official quiz id, the quizzes table id, for the quiz', async () => {
    const { result } = renderHook(
      () => useOfficialQuiz({ courseCode: 'lcsp', quizNumber: 2 }),
      { wrapper: TestQueryClientProvider },
    );

    await waitFor(() => expect(result.current.officialQuizId).toBe(2));
  });

  it('returns no official quiz id when no matching record exists', async () => {
    const { result } = renderHook(
      () => useOfficialQuiz({ courseCode: 'lcsp', quizNumber: 99 }),
      { wrapper: TestQueryClientProvider },
    );
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.officialQuizId).toBeUndefined();
  });

  it('returns undefined quizTitle when no matching record exists', async () => {
    const { result } = renderHook(
      () => useOfficialQuiz({ courseCode: 'lcsp', quizNumber: 99 }),
      { wrapper: TestQueryClientProvider },
    );
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });
    expect(result.current.quizTitle).toBeUndefined();
  });
});
