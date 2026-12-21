import type { ExampleWithVocabulary } from '@learncraft-spanish/shared';
import { createMockTextQuizReturn } from '@application/units/useTextQuiz/useTextQuiz.mock';
import {
  mockUseReviewMyFlashcardsTextQuiz,
  overrideMockUseReviewMyFlashcardsTextQuiz,
  resetMockUseReviewMyFlashcardsTextQuiz,
} from '@application/useCases/TextQuiz/useReviewMyFlashcardsTextQuiz.mock';
import { ReviewMyFlashcardsTextQuiz } from '@interface/components/Quizzing/TextQuiz/ReviewMyFlashcardsTextQuiz';
import { render, screen } from '@testing-library/react';
import { createMockExampleWithVocabularyList } from '@testing/factories/exampleFactory';
import MockAllProviders from 'mocks/Providers/MockAllProviders';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock the useCase
vi.mock('@application/useCases/TextQuiz/useReviewMyFlashcardsTextQuiz', () => ({
  useReviewMyFlashcardsTextQuiz: () => mockUseReviewMyFlashcardsTextQuiz,
}));

describe('reviewMyFlashcardsTextQuiz', () => {
  const mockExamples: ExampleWithVocabulary[] =
    createMockExampleWithVocabularyList(3);
  const mockCleanupFunction = vi.fn();

  const defaultProps = {
    textQuizProps: {
      examples: mockExamples,
      startWithSpanish: false,
      cleanupFunction: mockCleanupFunction,
    },
  };

  beforeEach(() => {
    resetMockUseReviewMyFlashcardsTextQuiz();
  });

  it('renders the redesigned TextQuizV2Screen on v2', () => {
    overrideMockUseReviewMyFlashcardsTextQuiz(
      createMockTextQuizReturn({
        quizLength: 3,
        exampleNumber: 1,
      }),
    );

    render(
      <MockAllProviders>
        <ReviewMyFlashcardsTextQuiz {...defaultProps} />
      </MockAllProviders>,
    );

    expect(screen.getAllByText('1 / 3').length).toBeGreaterThan(0);
    expect(screen.queryByText(/1 of 3/)).toBeNull();
    expect(screen.getByText('My Flashcards Quiz')).toBeInTheDocument();
    expect(screen.getByText('Text Quiz')).toBeInTheDocument();
  });
});
