import type { QuizGroup } from '@learncraft-spanish/shared';
import { useAllQuizGroups } from '@application/queries/useAllQuizGroups';
import { useMemo } from 'react';
export interface UseSearchByQuizFilterParams {
  quizGroupId: number | undefined;
}

export interface UseSearchByQuizFilterResult {
  quizOptions: QuizGroup['quizzes'];
  isLoading: boolean;
  error: Error | null;
}

export function useSearchByQuizFilter({
  quizGroupId,
}: UseSearchByQuizFilterParams): UseSearchByQuizFilterResult {
  const {
    quizGroups,
    isLoading: isLoadingQuizGroups,
    error,
  } = useAllQuizGroups();

  // quizOptions are the quizzes for the selected course
  const quizOptions = useMemo(() => {
    if (!quizGroups || isLoadingQuizGroups || error) {
      return [];
    }
    const quizGroup = quizGroups?.find((group) => group.id === quizGroupId);
    return quizGroup?.quizzes ?? [];
  }, [quizGroupId, quizGroups, isLoadingQuizGroups, error]);

  return {
    quizOptions,
    isLoading: isLoadingQuizGroups,
    error,
  };
}
