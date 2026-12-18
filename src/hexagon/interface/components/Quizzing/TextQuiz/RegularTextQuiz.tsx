import type { UseTextQuizProps } from '@application/units/useTextQuiz';
import type { JSX } from 'react';
import { useTextQuiz } from '@application/units/useTextQuiz';
import { officialQuizTitle, textQuizTitle } from '@domain/functions/quizTitle';
import { TextQuizV2Screen } from '@interface/components/Quizzing/TextQuiz/TextQuizV2Screen';

interface RegularTextQuizProps {
  /** Set only by `OfficialQuiz` — the API's course + quiz number. Its
   * presence is how this component tells an Official quiz apart from a
   * Custom quiz, both of which mount it. Absent, this renders the Custom
   * Quiz title instead. */
  quizTitle?: string;
  textQuizProps: UseTextQuizProps;
}

/**
 * Used by Official Quizzes and Custom Quiz.
 */
export function RegularTextQuiz({
  quizTitle,
  textQuizProps,
}: RegularTextQuizProps): JSX.Element {
  const useTextQuizReturn = useTextQuiz(textQuizProps);
  const title =
    quizTitle !== undefined
      ? officialQuizTitle(quizTitle)
      : textQuizTitle('custom', false);
  return (
    <TextQuizV2Screen
      useTextQuizReturn={useTextQuizReturn}
      eyebrow={title.eyebrow}
      subtitle={title.subtitle}
    />
  );
}
