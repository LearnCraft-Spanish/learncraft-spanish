import type { ExampleWithVocabulary } from '@learncraft-spanish/shared';
import {
  createMockTextQuizReturn,
  mockUseTextQuiz,
  overrideMockUseTextQuiz,
  resetMockUseTextQuiz,
} from '@application/units/useTextQuiz/useTextQuiz.mock';
import { RegularTextQuiz } from '@interface/components/Quizzing/TextQuiz/RegularTextQuiz';
import { render, screen } from '@testing-library/react';
import { createMockExampleWithVocabularyList } from '@testing/factories/exampleFactory';
import MockAllProviders from 'mocks/Providers/MockAllProviders';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock the useTextQuiz hook
vi.mock('@application/units/useTextQuiz', () => ({
  useTextQuiz: () => mockUseTextQuiz,
}));

describe('regularTextQuiz', () => {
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
    resetMockUseTextQuiz();
  });

  it('renders the redesigned TextQuizV2Screen', () => {
    overrideMockUseTextQuiz(
      createMockTextQuizReturn({
        quizLength: 3,
        exampleNumber: 1,
      }),
    );

    render(
      <MockAllProviders>
        <RegularTextQuiz {...defaultProps} />
      </MockAllProviders>,
    );

    // Rendered in both the mobile and desktop rows of QuizProgressHeader.
    expect(screen.getAllByText('1 / 3').length).toBeGreaterThan(0);
    expect(screen.queryByText(/1 of 3/)).toBeNull();
    expect(screen.getByText('Custom Quiz')).toBeInTheDocument();
    expect(screen.getByText('Text Quiz')).toBeInTheDocument();
  });

  it('shows the official quiz title when a quizTitle is passed', () => {
    overrideMockUseTextQuiz(
      createMockTextQuizReturn({
        quizLength: 5,
        exampleNumber: 2,
      }),
    );

    render(
      <MockAllProviders>
        <RegularTextQuiz {...defaultProps} quizTitle="Practice Quiz" />
      </MockAllProviders>,
    );

    expect(screen.getByText('Practice Quiz')).toBeInTheDocument();
    expect(screen.queryByText('Text Quiz')).toBeNull();
  });
});
