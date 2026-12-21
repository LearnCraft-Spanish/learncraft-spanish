import type { ExampleWithVocabulary } from '@learncraft-spanish/shared';
import {
  mockUseReviewMyFlashcardsAudioQuiz,
  overrideMockUseReviewMyFlashcardsAudioQuiz,
  resetMockUseReviewMyFlashcardsAudioQuiz,
} from '@application/units/AudioQuiz/useReviewMyFlashcardsAudioQuiz.mock';
import { AudioQuizType } from '@domain/audioQuizzing';
import { ReviewMyFlashcardsAudioQuiz } from '@interface/components/Quizzing/AudioQuiz/ReviewMyFlashcardsAudioQuiz';
import { cleanup, render, screen } from '@testing-library/react';
import { createMockExampleWithVocabularyList } from '@testing/factories/exampleFactory';
import MockAllProviders from 'mocks/Providers/MockAllProviders';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@application/units/AudioQuiz/useReviewMyFlashcardsAudioQuiz', () => ({
  useReviewMyFlashcardsAudioQuiz: () => mockUseReviewMyFlashcardsAudioQuiz,
}));

const examples: ExampleWithVocabulary[] =
  createMockExampleWithVocabularyList(3);

describe('reviewMyFlashcardsAudioQuiz', () => {
  const audioQuizProps = {
    examplesToQuiz: examples,
    audioQuizType: AudioQuizType.Listening,
    autoplay: false,
    ready: true,
    cleanupFunction: vi.fn(),
  };

  beforeEach(() => {
    resetMockUseReviewMyFlashcardsAudioQuiz();
    overrideMockUseReviewMyFlashcardsAudioQuiz({
      audioQuizType: AudioQuizType.Listening,
      currentExampleNumber: 1,
      quizLength: 3,
      currentStepValue: {
        ...mockUseReviewMyFlashcardsAudioQuiz.currentStepValue!,
        displayText: 'Playing English',
      },
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('renders the redesigned screen for a v2 student', () => {
    render(
      <MockAllProviders>
        <ReviewMyFlashcardsAudioQuiz audioQuizProps={audioQuizProps} />
      </MockAllProviders>,
    );

    expect(screen.getAllByText('My Flashcards Quiz').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Listening Quiz').length).toBeGreaterThan(0);
  });
});
