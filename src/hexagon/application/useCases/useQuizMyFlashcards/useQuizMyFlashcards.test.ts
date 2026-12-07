import type { UseCombinedFiltersWithVocabularyReturnType } from '@application/units/Filtering/useCombinedFiltersWithVocabulary';
import type { AudioQuizSetupReturn } from '@application/units/useAudioQuizSetup';
import type { TextQuizSetupReturn } from '@application/units/useTextQuizSetup';
import type { CourseWithLessons } from '@learncraft-spanish/shared';
import { PreSetQuizPreset } from '@application/units/Filtering/FilterPresets/preSetQuizzes';
import {
  MyFlashcardsQuizType,
  useQuizMyFlashcards,
} from '@application/useCases/useQuizMyFlashcards/useQuizMyFlashcards';
import { AudioQuizType } from '@domain/audioQuizzing';
import { act, renderHook } from '@testing-library/react';
import { createMockExampleWithVocabularyList } from '@testing/factories/exampleFactory';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const primeAudioElement = vi.fn();

let exampleFilter: UseCombinedFiltersWithVocabularyReturnType;
let textSetup: TextQuizSetupReturn;
let audioSetup: AudioQuizSetupReturn;
let filterError: Error | null;

vi.mock('@application/adapters/audioAdapter', () => ({
  useAudioAdapter: () => ({ primeAudioElement }),
}));

vi.mock('@application/units/Filtering/useFilterOwnedFlashcards', () => ({
  useFilterOwnedFlashcards: () => ({
    filteredFlashcards: [],
    studentFlashcardsLoading: false,
    error: filterError,
  }),
}));

vi.mock(
  '@application/units/Filtering/useCombinedFiltersWithVocabulary',
  () => ({
    useCombinedFiltersWithVocabulary: () => exampleFilter,
  }),
);

vi.mock('@application/units/useTextQuizSetup', () => ({
  useTextQuizSetup: () => textSetup,
}));

vi.mock('@application/units/useAudioQuizSetup', () => ({
  useAudioQuizSetup: () => audioSetup,
}));

vi.mock('@application/units/useSkillTagSearch', () => ({
  useSkillTagSearch: () => ({
    tagSearchTerm: '',
    tagSuggestions: [],
    updateTagSearchTerm: vi.fn(),
    removeTagFromSuggestions: vi.fn(),
    addTagBackToSuggestions: vi.fn(),
    isLoading: false,
    error: null,
  }),
}));

function createExampleFilter(
  course: CourseWithLessons | null,
): UseCombinedFiltersWithVocabularyReturnType {
  return {
    course,
    bulkUpdateSkillTagKeys: vi.fn<(skillTagKeys: string[]) => void>(),
    updateExcludeSpanglish: vi.fn<(excludeSpanglish: boolean) => void>(),
    updateAudioOnly: vi.fn<(audioOnly: boolean) => void>(),
    updateIncludeUnpublished: vi.fn<(includeUnpublished: boolean) => void>(),
    setFilterPreset: vi.fn<(preset: PreSetQuizPreset) => void>(),
    updateFromLessonNumber: vi.fn<(lessonNumber: number) => void>(),
    skillTagSearch: {
      updateTagSearchTerm:
        vi.fn<(target?: EventTarget & HTMLInputElement) => void>(),
    },
  } as unknown as UseCombinedFiltersWithVocabularyReturnType;
}

function createTextSetup(
  overrides: Partial<TextQuizSetupReturn> = {},
): TextQuizSetupReturn {
  return {
    availableQuizLengths: [20],
    quizLength: 20,
    setSelectedQuizLength: vi.fn(),
    canAccessSRS: false,
    isSrsProgressTracked: false,
    srsQuiz: false,
    setSrsQuiz: vi.fn(),
    startWithSpanish: false,
    setStartWithSpanish: vi.fn(),
    canAccessCustom: false,
    customFlashcardsChoice: 'included',
    setCustomFlashcardsChoice: vi.fn(),
    examplesToQuiz: [],
    isLoading: false,
    error: null,
    totalCount: 1200,
    ...overrides,
  };
}

function createAudioSetup(
  overrides: Partial<AudioQuizSetupReturn> = {},
): AudioQuizSetupReturn {
  return {
    availableQuizLengths: [10],
    selectedQuizLength: 10,
    setSelectedQuizLength: vi.fn(),
    totalExamples: 4,
    audioQuizType: AudioQuizType.Speaking,
    setAudioQuizType: vi.fn(),
    autoplay: false,
    setAutoplay: vi.fn(),
    ...overrides,
  };
}

describe('useQuizMyFlashcards', () => {
  beforeEach(() => {
    exampleFilter = createExampleFilter(null);
    textSetup = createTextSetup();
    audioSetup = createAudioSetup();
    filterError = null;
    primeAudioElement.mockClear();
  });

  it('labels a text quiz with the match count and the number the quiz will draw', () => {
    const { result } = renderHook(() => useQuizMyFlashcards());

    expect(result.current.isAudioQuiz).toBe(false);
    expect(result.current.countLabel).toBe('1,200 flashcards found');
    expect(result.current.ctaLabel).toBe('Quiz 20 flashcards');
  });

  it('switches the labels when the quiz type is audio', () => {
    const { result } = renderHook(() => useQuizMyFlashcards());

    act(() => {
      result.current.setQuizType(MyFlashcardsQuizType.Audio);
    });

    expect(result.current.isAudioQuiz).toBe(true);
    expect(result.current.countLabel).toBe('4 audio examples found');
    expect(result.current.ctaLabel).toBe('Quiz 4 audio examples');
  });

  it('snaps a prerequisite course back to its virtual lesson', () => {
    exampleFilter = createExampleFilter({
      id: 7,
      name: 'Post-Podcast Lessons',
      published: true,
      lessons: [{ id: 1, lessonNumber: 4, courseName: 'Post-Podcast Lessons' }],
    });

    const { result } = renderHook(() => useQuizMyFlashcards());

    act(() => {
      result.current.resetFilters();
    });

    expect(exampleFilter.updateFromLessonNumber).toHaveBeenCalledWith(-7001);
    expect(exampleFilter.setFilterPreset).toHaveBeenCalledWith(
      PreSetQuizPreset.None,
    );
  });

  it('leaves the lesson range alone when the selected course has no lessons', () => {
    exampleFilter = createExampleFilter({
      id: 2,
      name: 'LearnCraft Spanish',
      published: true,
      lessons: [],
    });

    const { result } = renderHook(() => useQuizMyFlashcards());

    act(() => {
      result.current.resetFilters();
    });

    expect(exampleFilter.updateFromLessonNumber).not.toHaveBeenCalled();
  });

  it('starts a text quiz with as many cards as the chosen length allows', () => {
    const examples = createMockExampleWithVocabularyList(3);
    textSetup = createTextSetup({
      examplesToQuiz: examples,
      quizLength: 2,
      totalCount: 3,
    });

    const { result } = renderHook(() => useQuizMyFlashcards());

    expect(result.current.quizNotReady).toBe(false);

    act(() => {
      result.current.readyQuiz();
    });

    expect(result.current.quizReady).toBe(true);
    expect(result.current.textQuizProps.examples).toHaveLength(2);
    expect(primeAudioElement).not.toHaveBeenCalled();
  });

  it('primes playback when an audio quiz starts', () => {
    audioSetup = createAudioSetup({ totalExamples: 4, selectedQuizLength: 2 });

    const { result } = renderHook(() => useQuizMyFlashcards());

    act(() => {
      result.current.setQuizType(MyFlashcardsQuizType.Audio);
    });
    act(() => {
      result.current.readyQuiz();
    });

    expect(result.current.quizReady).toBe(true);
    expect(primeAudioElement).toHaveBeenCalledOnce();
  });

  it('surfaces a flashcard-filter failure', () => {
    filterError = new Error('flashcards failed');

    const { result } = renderHook(() => useQuizMyFlashcards());

    expect(result.current.error).toEqual(new Error('flashcards failed'));
  });

  it('does not start an empty quiz, then starts once cards exist', () => {
    const examples = createMockExampleWithVocabularyList(3);
    textSetup = createTextSetup({
      examplesToQuiz: [],
      quizLength: 2,
      totalCount: 0,
    });

    const { result, rerender } = renderHook(() => useQuizMyFlashcards());

    act(() => {
      result.current.readyQuiz();
    });
    expect(result.current.quizReady).toBe(false);

    textSetup = createTextSetup({
      examplesToQuiz: examples,
      quizLength: 2,
      totalCount: 3,
    });
    rerender();

    act(() => {
      result.current.readyQuiz();
    });

    expect(result.current.quizReady).toBe(true);
    expect(result.current.textQuizProps.examples).toHaveLength(2);
  });
  describe('quiz session recording', () => {
    const examples = createMockExampleWithVocabularyList(3);

    function startQuiz(
      props: Parameters<typeof useQuizMyFlashcards>[0] = {},
      quizType: MyFlashcardsQuizType = MyFlashcardsQuizType.Text,
    ) {
      const rendered = renderHook(() => useQuizMyFlashcards(props));
      act(() => {
        rendered.result.current.setQuizType(quizType);
      });
      act(() => {
        rendered.result.current.readyQuiz();
      });
      return rendered.result;
    }

    beforeEach(() => {
      textSetup = createTextSetup({ examplesToQuiz: examples, quizLength: 3 });
      audioSetup = createAudioSetup({
        totalExamples: 4,
        selectedQuizLength: 2,
      });
    });

    it('hands the quiz nothing to record until the quiz starts', () => {
      const { result } = renderHook(() => useQuizMyFlashcards());

      expect(result.current.textQuizProps.quizSessionRecording).toBeUndefined();
      expect(
        result.current.audioQuizProps.quizSessionRecording,
      ).toBeUndefined();
    });

    it('records a spaced repetition text quiz as myFlashcards, text and srs', () => {
      textSetup = createTextSetup({
        examplesToQuiz: examples,
        quizLength: 3,
        srsQuiz: true,
      });

      const result = startQuiz();

      expect(result.current.textQuizProps.quizSessionRecording).toEqual({
        source: 'myFlashcards',
        format: 'text',
        audioMode: null,
        reviewMode: 'srs',
        officialQuizId: null,
        courseId: null,
        fromLesson: null,
        toLesson: null,
        skillTagKeys: [],
        preset: null,
      });
    });

    it('records a regular text quiz as myFlashcards, text and regular', () => {
      const result = startQuiz();

      expect(result.current.textQuizProps.quizSessionRecording).toMatchObject({
        source: 'myFlashcards',
        format: 'text',
        audioMode: null,
        reviewMode: 'regular',
      });
    });

    it.each([
      [AudioQuizType.Speaking, 'speaking'],
      [AudioQuizType.Listening, 'listening'],
    ] as const)(
      'records an audio quiz in %s mode as regular, never srs',
      (audioQuizType, audioMode) => {
        audioSetup = createAudioSetup({ totalExamples: 4, audioQuizType });
        textSetup = createTextSetup({
          examplesToQuiz: examples,
          quizLength: 3,
          srsQuiz: true,
        });

        const result = startQuiz({}, MyFlashcardsQuizType.Audio);

        expect(
          result.current.audioQuizProps.quizSessionRecording,
        ).toMatchObject({
          source: 'myFlashcards',
          format: 'audio',
          audioMode,
          reviewMode: 'regular',
        });
      },
    );

    it('leaves out the lesson range and tags when advanced filtering is off', () => {
      Object.assign(exampleFilter, {
        courseId: 2,
        fromLessonNumber: 3,
        toLessonNumber: 9,
        selectedSkillTags: [{ key: 'Verb-1' }],
        filterPreset: PreSetQuizPreset.None,
      });

      const result = startQuiz({ initialFilterOwnedFlashcards: false });

      expect(result.current.textQuizProps.quizSessionRecording).toMatchObject({
        courseId: null,
        fromLesson: null,
        toLesson: null,
        skillTagKeys: [],
        preset: null,
      });
    });

    it('records the lesson range and tags when advanced filtering uses tags', () => {
      Object.assign(exampleFilter, {
        courseId: 2,
        fromLessonNumber: 3,
        toLessonNumber: 9,
        selectedSkillTags: [
          { key: 'Verb-1' },
          { key: 'Conjugation-Subjunctive past' },
        ],
        filterPreset: PreSetQuizPreset.None,
      });

      const result = startQuiz({ initialFilterOwnedFlashcards: true });

      expect(result.current.textQuizProps.quizSessionRecording).toMatchObject({
        courseId: 2,
        fromLesson: 3,
        toLesson: 9,
        skillTagKeys: ['Verb-1', 'Conjugation-Subjunctive past'],
        preset: null,
      });
    });

    it('records the preset and its keys when advanced filtering uses a preset', () => {
      Object.assign(exampleFilter, {
        courseId: 2,
        fromLessonNumber: 1,
        toLessonNumber: 20,
        selectedSkillTags: [{ key: 'Verb-1' }, { key: 'Verb-5' }],
        filterPreset: PreSetQuizPreset.SerEstar,
      });

      const result = startQuiz({ initialFilterOwnedFlashcards: true });

      expect(result.current.textQuizProps.quizSessionRecording).toMatchObject({
        skillTagKeys: ['Verb-1', 'Verb-5'],
        preset: 'Ser/Estar',
      });
    });

    it('records advanced filtering with a lesson range only as untargeted', () => {
      Object.assign(exampleFilter, {
        courseId: 2,
        fromLessonNumber: 1,
        toLessonNumber: 20,
        selectedSkillTags: [],
        filterPreset: PreSetQuizPreset.None,
      });

      const result = startQuiz({ initialFilterOwnedFlashcards: true });

      expect(result.current.textQuizProps.quizSessionRecording).toMatchObject({
        courseId: 2,
        fromLesson: 1,
        toLesson: 20,
        skillTagKeys: [],
        preset: null,
      });
    });

    it('records a virtual prerequisite "from" lesson as the start of the course', () => {
      Object.assign(exampleFilter, {
        courseId: 7,
        fromLessonNumber: -7001,
        toLessonNumber: 15,
        selectedSkillTags: [],
        filterPreset: PreSetQuizPreset.None,
      });

      const result = startQuiz({ initialFilterOwnedFlashcards: true });

      expect(result.current.textQuizProps.quizSessionRecording).toMatchObject({
        courseId: 7,
        fromLesson: null,
        toLesson: 15,
      });
    });

    it('stops recording once the quiz is left', () => {
      const result = startQuiz();

      act(() => {
        result.current.cleanupQuiz();
      });

      expect(result.current.textQuizProps.quizSessionRecording).toBeUndefined();
    });
  });
});
