import type { ExampleWithVocabulary } from '@learncraft-spanish/shared';
import { useQuizAdapter } from '@application/adapters/quizAdapter';
import { useQuery } from '@tanstack/react-query';
export interface UseQuizExamplesResult {
  data: ExampleWithVocabulary[] | undefined;
  isLoading: boolean;
  error: Error | null;
  isFetching: boolean;
}

export function useQuizExamples({
  quizId,
  vocabularyComplete,
}: {
  quizId: number;
  vocabularyComplete?: boolean;
}): UseQuizExamplesResult {
  const { getQuizExamples } = useQuizAdapter();
  const { data, isLoading, error, isFetching } = useQuery({
    queryKey: ['quizExamples', quizId, vocabularyComplete],
    queryFn: () => getQuizExamples({ quizId, vocabularyComplete }),
    enabled: !!quizId,
  });
  return { data, isLoading, error, isFetching };
}
