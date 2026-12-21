import type { ExampleWithVocabulary } from '@learncraft-spanish/shared';
import { useOfficialQuizzesQuery } from '@application/queries/useOfficialQuizzesQuery';
import { useQuizExamplesQuery } from '@application/queries/useQuizExamplesQuery';
import { useMemo } from 'react';
export interface UseOfficialQuizResult {
  quizExamples: ExampleWithVocabulary[] | undefined;
  isLoading: boolean;
  error: Error | null;
  quizTitle: string | undefined;
  officialQuizId: number | undefined;
}

export function useOfficialQuiz({
  courseCode,
  quizNumber,
}: {
  courseCode: string;
  quizNumber: number;
}): UseOfficialQuizResult {
  const { quizGroups } = useOfficialQuizzesQuery();
  const { quizExamples, isLoading, error } = useQuizExamplesQuery({
    courseCode,
    quizNumber,
  });
  const officialQuiz = useMemo(() => {
    const quizGroup = quizGroups?.find((group) => group.urlSlug === courseCode);
    return quizGroup?.quizzes.find((quiz) => quiz.quizNumber === quizNumber);
  }, [courseCode, quizNumber, quizGroups]);
  return {
    quizExamples,
    isLoading,
    error,
    quizTitle: officialQuiz?.quizTitle,
    // The official quiz's `quizzes.id`; unknown until the quiz groups load
    officialQuizId: officialQuiz?.id,
  };
}
