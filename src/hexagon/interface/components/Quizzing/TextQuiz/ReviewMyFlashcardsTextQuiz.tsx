import type { UseTextQuizProps } from '@application/units/useTextQuiz';
import type { JSX } from 'react';
import { useReviewMyFlashcardsTextQuiz } from '@application/useCases/TextQuiz/useReviewMyFlashcardsTextQuiz';
import { textQuizTitle } from '@domain/functions/quizTitle';
import { TextQuizV2Screen } from '@interface/components/Quizzing/TextQuiz/TextQuizV2Screen';

interface ReviewMyFlashcardsTextQuizProps {
  textQuizProps: UseTextQuizProps;
}

/**
 * Always the My Flashcards (non-SRS) text quiz — its title is fixed rather
 * than threaded through as a prop, same rationale as `SrsTextQuiz`.
 */
export function ReviewMyFlashcardsTextQuiz({
  textQuizProps,
}: ReviewMyFlashcardsTextQuizProps): JSX.Element {
  const useReviewMyFlashcardsTextQuizReturn =
    useReviewMyFlashcardsTextQuiz(textQuizProps);
  const title = textQuizTitle('myFlashcards', false);
  return (
    <TextQuizV2Screen
      useTextQuizReturn={useReviewMyFlashcardsTextQuizReturn}
      eyebrow={title.eyebrow}
      subtitle={title.subtitle}
    />
  );
}
