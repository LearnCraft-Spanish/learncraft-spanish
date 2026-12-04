import { mockAudioAdapter } from '@application/adapters/audioAdapter.mock';
import { mockLocalStorageAdapter } from '@application/adapters/localStorageAdapter.mock';
import {
  mockUseExampleQuery,
  overrideMockUseExampleQuery,
} from '@application/queries/ExampleQueries/useExampleQuery.mock';
import { PreSetQuizPreset } from '@application/units/Filtering/FilterPresets/preSetQuizzes';
import {
  mockUseCombinedFilters,
  overrideMockUseCombinedFilters,
  resetMockUseCombinedFilters,
} from '@application/units/Filtering/useCombinedFilters.mock';
import { useTextQuiz } from '@application/units/useTextQuiz/useTextQuiz';
import { useCustomQuizV2 } from '@application/useCases/useCustomQuizV2';
import { validateQuizSession } from '@domain/quizSession/quizSession';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createMockExampleWithVocabularyList } from '@testing/factories/exampleFactory';
import { TestQueryClientProvider } from '@testing/providers/TestQueryClientProvider';
import { overrideAuthAndAppUser } from '@testing/utils/overrideAuthAndAppUser';
import { getAuthUserFromEmail } from 'mocks/data/serverlike/userTable';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@application/adapters/audioAdapter', () => ({
  useAudioAdapter: () => mockAudioAdapter,
}));

vi.mock('@application/queries/ExampleQueries/useExampleQuery', () => ({
  useExampleQuery: mockUseExampleQuery,
}));

vi.mock('@application/units/Filtering/useCombinedFilters', () => ({
  useCombinedFilters: () => mockUseCombinedFilters,
}));

// Tags and presets live in the filter state, so the filter hook is mocked here
// to hand the quiz the selection under test.
describe('useCustomQuizV2: recording a targeted quiz', () => {
  beforeEach(() => {
    resetMockUseCombinedFilters();
    overrideAuthAndAppUser(
      {
        authUser: getAuthUserFromEmail('student-lcsp@fake.not')!,
        isAuthenticated: true,
        isStudent: true,
      },
      { isOwnUser: true },
    );
    overrideMockUseExampleQuery({
      filteredExamples: createMockExampleWithVocabularyList(30),
      totalCount: 30,
      isLoading: false,
      isDependenciesLoading: false,
      error: null,
    });
    overrideMockUseCombinedFilters({
      courseId: 2,
      fromLessonNumber: 1,
      toLessonNumber: 12,
    });
  });

  async function startQuiz() {
    const { result } = renderHook(() => useCustomQuizV2(), {
      wrapper: TestQueryClientProvider,
    });
    await waitFor(() => expect(result.current.quizLength).toBe(20));
    await act(async () => {
      result.current.readyQuiz();
    });
    return result;
  }

  it('is untargeted when only a lesson range is used', async () => {
    const result = await startQuiz();

    expect(result.current.textQuizProps.quizSessionRecording).toMatchObject({
      courseId: 2,
      fromLesson: 1,
      toLesson: 12,
      skillTagKeys: [],
      preset: null,
    });
  });

  it('records the key of every skill tag used, with no preset', async () => {
    overrideMockUseCombinedFilters({
      selectedSkillTags: [
        { key: 'Verb-1' },
        { key: 'Conjugation-Subjunctive past' },
      ] as never,
      filterPreset: PreSetQuizPreset.None,
    });

    const result = await startQuiz();

    expect(result.current.textQuizProps.quizSessionRecording).toMatchObject({
      skillTagKeys: ['Verb-1', 'Conjugation-Subjunctive past'],
      preset: null,
    });
  });

  it('records the preset and its keys when a preset was used', async () => {
    overrideMockUseCombinedFilters({
      selectedSkillTags: [{ key: 'Verb-1' }, { key: 'Verb-5' }] as never,
      filterPreset: PreSetQuizPreset.SerEstar,
    });

    const result = await startQuiz();

    expect(result.current.audioQuizProps.quizSessionRecording).toMatchObject({
      skillTagKeys: ['Verb-1', 'Verb-5'],
      preset: 'Ser/Estar',
    });
  });

  it('keeps the selection from the moment the quiz started', async () => {
    overrideMockUseCombinedFilters({
      selectedSkillTags: [{ key: 'Verb-1' }] as never,
    });
    const result = await startQuiz();

    overrideMockUseCombinedFilters({ selectedSkillTags: [] });

    expect(
      result.current.textQuizProps.quizSessionRecording?.skillTagKeys,
    ).toEqual(['Verb-1']);
  });

  describe('a course with a prerequisite', () => {
    async function startTextQuizAndRecord() {
      const { result } = renderHook(
        () => {
          const quiz = useCustomQuizV2();
          const textQuiz = useTextQuiz(quiz.textQuizProps);
          return { quiz, textQuiz };
        },
        { wrapper: TestQueryClientProvider },
      );
      await waitFor(() => expect(result.current.quiz.quizLength).toBe(20));
      await act(async () => {
        result.current.quiz.readyQuiz();
      });
      return result;
    }

    function cachedSessions(): unknown[] {
      return (
        mockLocalStorageAdapter.getItem<unknown[]>('lcs-quiz-sessions:6') ?? []
      );
    }

    it('caches a valid session when the virtual prerequisite lesson is the start of Post-Challenge', async () => {
      overrideMockUseCombinedFilters({
        courseId: 5,
        fromLessonNumber: -5001,
        toLessonNumber: 12,
      });

      await startTextQuizAndRecord();

      const [session] = cachedSessions();
      expect(cachedSessions()).toHaveLength(1);
      expect(validateQuizSession(session).valid).toBe(true);
      expect(session).toMatchObject({
        source: 'custom',
        courseId: 5,
        fromLesson: null,
        toLesson: 12,
      });
    });

    it('caches a valid session for Post-Podcast too', async () => {
      overrideMockUseCombinedFilters({
        courseId: 7,
        fromLessonNumber: -7001,
        toLessonNumber: 30,
      });

      await startTextQuizAndRecord();

      const [session] = cachedSessions();
      expect(validateQuizSession(session).valid).toBe(true);
      expect(session).toMatchObject({
        courseId: 7,
        fromLesson: null,
        toLesson: 30,
      });
    });
  });
});
