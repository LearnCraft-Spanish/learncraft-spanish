import type { AudioQuizProps } from '@application/units/AudioQuiz/useAudioQuiz';
import type { UseCombinedFiltersWithVocabularyReturnType } from '@application/units/Filtering/useCombinedFiltersWithVocabulary';
import type { AudioQuizSetupReturn } from '@application/units/useAudioQuizSetup';
import type { UseSkillTagSearchReturnType } from '@application/units/useSkillTagSearch';
import type { UseTextQuizProps } from '@application/units/useTextQuiz';
import type { TextQuizSetupReturn } from '@application/units/useTextQuizSetup';
import type { QuizSessionDescriptor } from '@domain/quizSession/quizSession';
import type { ExampleWithVocabulary } from '@learncraft-spanish/shared/dist/domain/example/core-types';
import { useAudioAdapter } from '@application/adapters/audioAdapter';
import { PreSetQuizPreset } from '@application/units/Filtering/FilterPresets/preSetQuizzes';
import { useCombinedFiltersWithVocabulary } from '@application/units/Filtering/useCombinedFiltersWithVocabulary';
import { useFilterOwnedFlashcards } from '@application/units/Filtering/useFilterOwnedFlashcards';
import { useAudioQuizSetup } from '@application/units/useAudioQuizSetup';
import { useSkillTagSearch } from '@application/units/useSkillTagSearch';
import { useStudentFlashcards } from '@application/units/useStudentFlashcards';
import { useTextQuizSetup } from '@application/units/useTextQuizSetup';
import { lessonNumberAfterFilterReset } from '@domain/coursePrerequisites';
import {
  countLabel as buildCountLabel,
  ctaLabel as buildCtaLabel,
} from '@domain/functions/customQuizCopy';
import { fisherYatesShuffle } from '@domain/functions/fisherYatesShuffle';
import { describeMyFlashcardsQuiz } from '@domain/quizSession/quizSessionDescriptor';
import { useCallback, useMemo, useRef, useState } from 'react';
import silence1s from 'src/assets/audio/1s.mp3';

export enum MyFlashcardsQuizType {
  Text = 'text',
  Audio = 'audio',
}

export interface UseQuizMyFlashcardsProps {
  initialFilterOwnedFlashcards?: boolean;
}

export interface UseQuizMyFlashcardsReturn {
  audioQuizSetup: AudioQuizSetupReturn;
  textQuizSetup: TextQuizSetupReturn;

  exampleFilter: UseCombinedFiltersWithVocabularyReturnType;
  skillTagSearch: UseSkillTagSearchReturnType;
  textQuizProps: UseTextQuizProps;
  audioQuizProps: AudioQuizProps;

  filterOwnedFlashcards: boolean;
  setFilterOwnedFlashcards: (filterOwnedFlashcards: boolean) => void;
  /** Clears tags/toggles/lesson-range the same way Flashcard Manager's does. */
  resetFilters: () => void;
  quizType: MyFlashcardsQuizType;
  setQuizType: (quizType: MyFlashcardsQuizType) => void;
  isAudioQuiz: boolean;
  quizReady: boolean;
  quizNotReady: boolean;
  readyQuiz: () => void;
  cleanupQuiz: () => void;
  noFlashcards: boolean;

  /** `"N flashcards found"` / `"N audio examples found"`, per `quizType`. */
  countLabel: string;
  /** `"Quiz N flashcards"` — what the quiz will actually draw, not the total. */
  ctaLabel: string;

  isLoading: boolean;
  error: Error | null;
  isLoadingExamples: boolean;
  totalCount: number | null;
}

export function useQuizMyFlashcards(
  props: UseQuizMyFlashcardsProps = {},
): UseQuizMyFlashcardsReturn {
  const { initialFilterOwnedFlashcards = false } = props;
  const { primeAudioElement } = useAudioAdapter();

  // Static snapshots of examples taken when quiz starts to prevent live updates from affecting active quiz
  const staticTextExamples = useRef<ExampleWithVocabulary[]>([]);
  const staticAudioExamples = useRef<ExampleWithVocabulary[]>([]);
  // What the quiz is, snapshotted when it starts, for its Quiz Session.
  const quizSessionRecording = useRef<QuizSessionDescriptor | undefined>(
    undefined,
  );

  // Local state for the quiz ready state
  const [quizReady, setQuizReady] = useState(false);
  // Local state for the quiz type
  const [quizType, setQuizType] = useState<MyFlashcardsQuizType>(
    MyFlashcardsQuizType.Text,
  );
  // Local state for filtering owned flashcards
  const [filterOwnedFlashcards, setFilterOwnedFlashcards] = useState(
    initialFilterOwnedFlashcards,
  );

  const { error: studentFlashcardsError } = useStudentFlashcards();

  // To get the filtered owned flashcards - create local version
  const {
    filteredFlashcards,
    studentFlashcardsLoading,
    error: filteredFlashcardsError,
  } = useFilterOwnedFlashcards(filterOwnedFlashcards);

  const exampleFilter: UseCombinedFiltersWithVocabularyReturnType =
    useCombinedFiltersWithVocabulary();

  // Mirrors useFlashcardManager's resetFilters: clears tags/toggles/preset,
  // then snaps the lesson range back to the selected course's first lesson
  // (or its prerequisite range, if it has one).
  const resetFilters = useCallback((): void => {
    exampleFilter.bulkUpdateSkillTagKeys([]);
    exampleFilter.updateExcludeSpanglish(false);
    exampleFilter.updateAudioOnly(false);
    exampleFilter.updateIncludeUnpublished(false);
    exampleFilter.setFilterPreset(PreSetQuizPreset.None);
    exampleFilter.skillTagSearch.updateTagSearchTerm();

    const lessonNumber = lessonNumberAfterFilterReset(exampleFilter.course);
    if (lessonNumber !== null) {
      exampleFilter.updateFromLessonNumber(lessonNumber);
    }
  }, [exampleFilter]);

  // Get the examples from the flashcards
  const filteredExamples = useMemo(
    () => filteredFlashcards?.map((flashcard) => flashcard.example) ?? [],
    [filteredFlashcards],
  );

  // Filtered for audio also
  const filteredAudioFlashcards = useMemo(
    () =>
      filteredFlashcards?.filter(
        (flashcard) => flashcard.example.spanishAudio?.length > 0,
      ),
    [filteredFlashcards],
  );

  // Get the examples from the flashcards
  const filteredAudioExamples = useMemo(
    () => filteredAudioFlashcards?.map((flashcard) => flashcard.example) ?? [],
    [filteredAudioFlashcards],
  );

  // Call the audio quiz setup hook
  const audioQuizSetup = useAudioQuizSetup(filteredAudioExamples);

  // call the text quiz setup hook
  const textQuizSetup = useTextQuizSetup({
    examples: filteredExamples ?? [],
    ownedOnly: true,
  });

  // Destructuring only the traits we need here
  const { isLoading: textQuizLoading, error: textQuizError } = textQuizSetup;

  // Combine the loading and error states (audio would be redundant, purely derived)
  const isLoading = textQuizLoading || studentFlashcardsLoading;
  const error =
    filteredFlashcardsError || textQuizError || studentFlashcardsError;

  // To warn user if they try to quiz without flashcards
  const noFlashcards =
    !isLoading &&
    !error &&
    !filterOwnedFlashcards &&
    filteredExamples?.length === 0;

  // Quiz Not Ready
  const quizNotReady = useMemo(() => {
    if (quizType === MyFlashcardsQuizType.Text) {
      return !textQuizSetup.examplesToQuiz.length;
    } else if (quizType === MyFlashcardsQuizType.Audio) {
      return !audioQuizSetup.totalExamples;
    }
    return false;
  }, [
    quizType,
    textQuizSetup.examplesToQuiz.length,
    audioQuizSetup.totalExamples,
  ]);

  const readyQuiz = useCallback(() => {
    if (quizNotReady) {
      return;
    }

    // Take static snapshots of current examples when quiz starts
    if (quizType === MyFlashcardsQuizType.Text) {
      const shuffledExamples = fisherYatesShuffle([
        ...textQuizSetup.examplesToQuiz,
      ]);
      staticTextExamples.current = shuffledExamples.slice(
        0,
        textQuizSetup.quizLength,
      );
    } else if (quizType === MyFlashcardsQuizType.Audio) {
      primeAudioElement(silence1s);
      const shuffledExamples = fisherYatesShuffle([...filteredAudioExamples]);
      staticAudioExamples.current = shuffledExamples.slice(
        0,
        audioQuizSetup.selectedQuizLength,
      );
    }

    // A lesson range and skill tags only count when advanced filtering is on
    quizSessionRecording.current = describeMyFlashcardsQuiz({
      audioQuizType:
        quizType === MyFlashcardsQuizType.Audio
          ? audioQuizSetup.audioQuizType
          : null,
      isSrs: textQuizSetup.srsQuiz,
      filtering: filterOwnedFlashcards
        ? {
            lessonRange: {
              courseId: exampleFilter.courseId,
              fromLesson: exampleFilter.fromLessonNumber,
              toLesson: exampleFilter.toLessonNumber,
            },
            targetFilters: {
              skillTagKeys: exampleFilter.selectedSkillTags.map(
                (tag) => tag.key,
              ),
              filterPreset: exampleFilter.filterPreset,
            },
          }
        : null,
    });

    setQuizReady(true);
  }, [
    audioQuizSetup.audioQuizType,
    textQuizSetup.srsQuiz,
    filterOwnedFlashcards,
    exampleFilter.courseId,
    exampleFilter.fromLessonNumber,
    exampleFilter.toLessonNumber,
    exampleFilter.selectedSkillTags,
    exampleFilter.filterPreset,
    quizNotReady,
    setQuizReady,
    quizType,
    primeAudioElement,
    textQuizSetup.examplesToQuiz,
    textQuizSetup.quizLength,
    filteredAudioExamples,
    audioQuizSetup.selectedQuizLength,
  ]);

  const cleanupQuiz = useCallback(() => {
    // Clear static snapshots when quiz ends
    staticTextExamples.current = [];
    staticAudioExamples.current = [];
    quizSessionRecording.current = undefined;
    setQuizReady(false);
  }, [setQuizReady]);

  // Destructure for the text quiz props
  const { startWithSpanish } = textQuizSetup;

  // Use static examples when quiz is ready, otherwise use live data for setup
  const textExamplesToQuiz = useMemo(() => {
    if (quizReady) {
      return staticTextExamples.current;
    }
    // During setup, still use live data for quiz length calculations
    return [];
  }, [quizReady]);

  // Return the text quiz props
  const textQuizProps: UseTextQuizProps = {
    examples: textExamplesToQuiz,
    startWithSpanish,
    cleanupFunction: cleanupQuiz,
    quizSessionRecording: quizReady ? quizSessionRecording.current : undefined,
  };

  // Destructure for the audio quiz props
  const { audioQuizType, autoplay } = audioQuizSetup;

  // Use static examples when quiz is ready, otherwise use live data for setup
  const audioExamplesToQuiz = useMemo(() => {
    if (quizReady) {
      return staticAudioExamples.current;
    }
    // During setup, still use live data for quiz length calculations
    return [];
  }, [quizReady]);

  const audioQuizProps: AudioQuizProps = {
    examplesToQuiz: audioExamplesToQuiz,
    audioQuizType,
    autoplay,
    ready: quizReady,
    cleanupFunction: cleanupQuiz,
    quizSessionRecording: quizReady ? quizSessionRecording.current : undefined,
  };

  const skillTagSearch: UseSkillTagSearchReturnType = useSkillTagSearch();

  const totalCount = useMemo(() => {
    if (quizType === MyFlashcardsQuizType.Text) {
      return textQuizSetup.totalCount;
    } else if (quizType === MyFlashcardsQuizType.Audio) {
      return audioQuizSetup.totalExamples;
    }
    return 0;
  }, [quizType, textQuizSetup.totalCount, audioQuizSetup.totalExamples]);

  const isAudioQuiz = quizType === MyFlashcardsQuizType.Audio;

  const quizLength =
    quizType === MyFlashcardsQuizType.Audio
      ? audioQuizSetup.selectedQuizLength
      : textQuizSetup.quizLength;

  // Return the hooks, props, and local state
  return {
    // Quiz Setup Hooks
    audioQuizSetup,
    textQuizSetup,
    exampleFilter,
    skillTagSearch,
    // Quiz Props
    textQuizProps,
    audioQuizProps,

    // Local states and methods for top level
    filterOwnedFlashcards,
    setFilterOwnedFlashcards,
    resetFilters,
    quizType,
    setQuizType,
    isAudioQuiz,
    quizReady,
    quizNotReady,
    readyQuiz,
    cleanupQuiz,
    noFlashcards,

    countLabel: buildCountLabel(totalCount ?? 0, isAudioQuiz),
    ctaLabel: buildCtaLabel(totalCount ?? 0, quizLength, isAudioQuiz),

    // Loading and error states
    isLoading,
    error,

    isLoadingExamples: studentFlashcardsLoading,
    totalCount,
  };
}
