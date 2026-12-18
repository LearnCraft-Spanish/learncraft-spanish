import type { ExampleWithVocabulary } from '@learncraft-spanish/shared';
import { useOfficialQuizAdapter } from '@application/adapters/officialQuizAdapter';
import { useQuery } from '@tanstack/react-query';

export interface UseQuizExamplesQueryResult {
  quizExamples: ExampleWithVocabulary[] | undefined;
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
}

export function useQuizExamplesQuery({
  courseCode,
  quizNumber,
  ignoreCache = false,
}: {
  courseCode: string;
  quizNumber: number;
  ignoreCache?: boolean;
}): UseQuizExamplesQueryResult {
  const { getOfficialQuizExamples } = useOfficialQuizAdapter();
  const quizExamplesQuery = useQuery({
    queryKey: ['quizExamples', courseCode, quizNumber],
    queryFn: () =>
      getOfficialQuizExamples({ courseCode, quizNumber, ignoreCache }),
    enabled: courseCode !== '' && quizNumber > 0,
  });
  return {
    quizExamples: quizExamplesQuery.data,
    isLoading: quizExamplesQuery.isLoading,
    isFetching: quizExamplesQuery.isFetching,
    error: quizExamplesQuery.error,
  };
}
