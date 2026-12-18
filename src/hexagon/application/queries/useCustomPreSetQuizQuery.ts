import type { ExampleWithVocabulary } from '@learncraft-spanish/shared';
import { useExampleAdapter } from '@application/adapters/exampleAdapter';
import { ExampleFilterContext } from '@application/coordinators/contexts/ExampleFilterContext';
import { useSelectedCourseAndLessons } from '@application/coordinators/hooks/useSelectedCourseAndLessons';
import { useSkillTags } from '@application/queries/useSkillTags';
import { transformToLessonRanges } from '@domain/coursePrerequisites';
import { useQuery } from '@tanstack/react-query';
import { use, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';

export interface UseCustomPreSetQuizQueryResult {
  quizExamples: ExampleWithVocabulary[] | undefined;
  isLoading: boolean;
  error: Error | null;
}

export function useCustomPreSetQuizQuery({
  quizTitle,
  quizSkillTagKeys,
}: {
  quizTitle: string;
  quizSkillTagKeys: string[];
}): UseCustomPreSetQuizQueryResult {
  const exampleAdapter = useExampleAdapter();
  const { course, toLesson, fromLesson } = useSelectedCourseAndLessons();
  const { exampleFilters } = use(ExampleFilterContext);
  const includeUnpublished = exampleFilters.includeUnpublished ?? false;

  const skillTags = useSkillTags();

  const skillTagsForQuiz = useMemo(() => {
    return skillTags.skillTags?.filter((tag) =>
      quizSkillTagKeys.includes(tag.key),
    );
  }, [skillTags, quizSkillTagKeys]);

  // Transform lesson selection to handle virtual prerequisites
  const lessonRanges = useMemo(() => {
    return transformToLessonRanges({
      courseId: course?.id,
      fromLessonNumber: fromLesson?.lessonNumber,
      toLessonNumber: toLesson?.lessonNumber,
    });
  }, [course, fromLesson, toLesson]);

  const { data, isLoading, error } = useQuery({
    queryKey: ['customPreSetQuiz', quizTitle, lessonRanges, includeUnpublished],
    queryFn: () =>
      exampleAdapter.getFilteredExamples({
        lessonRanges,
        excludeSpanglish: false,
        audioOnly: false,
        skillTags: skillTagsForQuiz,
        page: 1,
        limit: 150,
        seed: uuidv4(),
        includeUnpublished,
      }),
    enabled: !!course && !!toLesson,
  });

  return {
    quizExamples: data?.examples,
    isLoading,
    error,
  };
}
