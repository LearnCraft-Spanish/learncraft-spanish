import type { UseTextQuizProps } from '@application/units/useTextQuiz';
import type { JSX } from 'react';
import { useSrsTextQuiz } from '@application/useCases/TextQuiz/useSrsTextQuiz';
import { textQuizTitle } from '@domain/functions/quizTitle';
import { TextQuizV2Screen } from '@interface/components/Quizzing/TextQuiz/TextQuizV2Screen';

interface SrsTextQuizProps {
  textQuizProps: UseTextQuizProps;
}

/**
 * Always the My Flashcards SRS quiz — there is no other page that mounts
 * this component, so its title is fixed rather than threaded through as a
 * prop (unlike `RegularTextQuiz`, which is shared between Official and
 * Custom quizzes).
 */
export function SrsTextQuiz({ textQuizProps }: SrsTextQuizProps): JSX.Element {
  const { TextQuizReturn, srsQuizProps } = useSrsTextQuiz(textQuizProps);
  const title = textQuizTitle('myFlashcards', true);
  return (
    <TextQuizV2Screen
      useTextQuizReturn={TextQuizReturn}
      srsQuizProps={srsQuizProps}
      eyebrow={title.eyebrow}
      subtitle={title.subtitle}
    />
  );
}
