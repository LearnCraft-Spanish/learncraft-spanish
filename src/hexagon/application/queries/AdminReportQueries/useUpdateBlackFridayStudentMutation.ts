import type { UpdateBlackFridayStudentCommand } from '@application/ports/AdminReports/adminReportsPort';
import type { BlackFridayStudent } from '@learncraft-spanish/shared';
import type { UseMutationResult } from '@tanstack/react-query';
import { useAdminReportsAdapter } from '@application/adapters/AdminReports/adminReportsAdapter';
import { BLACK_FRIDAY_STUDENTS_REPORT_QUERY_KEY } from '@application/queries/AdminReportQueries/useBlackFridayStudentsReportQuery';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export interface UseUpdateBlackFridayStudentMutationReturn {
  updateBlackFridayStudentMutation: UseMutationResult<
    BlackFridayStudent,
    Error,
    UpdateBlackFridayStudentCommand
  >;
}

/** Saves run one at a time, in the order they were made */
const SAVE_SCOPE = { id: 'blackFridayStudent' };

export function useUpdateBlackFridayStudentMutation(): UseUpdateBlackFridayStudentMutationReturn {
  const adapter = useAdminReportsAdapter();
  const queryClient = useQueryClient();

  const updateBlackFridayStudentMutation = useMutation({
    scope: SAVE_SCOPE,
    mutationFn: (command: UpdateBlackFridayStudentCommand) =>
      adapter.updateBlackFridayStudent(command),
    // The saved row goes into the cached report at once, so the table never
    // shows the old values while the report reloads. Returning the refetch
    // keeps the save pending until the report is fresh.
    onSuccess: (saved) => {
      queryClient.setQueryData<BlackFridayStudent[]>(
        BLACK_FRIDAY_STUDENTS_REPORT_QUERY_KEY,
        (rows) =>
          rows?.map((row) => (row.studentId === saved.studentId ? saved : row)),
      );
      return queryClient.invalidateQueries({
        queryKey: BLACK_FRIDAY_STUDENTS_REPORT_QUERY_KEY,
      });
    },
  });

  return { updateBlackFridayStudentMutation };
}
