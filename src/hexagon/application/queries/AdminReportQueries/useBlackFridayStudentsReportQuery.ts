import type { BlackFridayStudent } from '@learncraft-spanish/shared';
import type { UseQueryResult } from '@tanstack/react-query';
import { useAdminReportsAdapter } from '@application/adapters/AdminReports/adminReportsAdapter';
import { useAuthAdapter } from '@application/adapters/authAdapter';
import { useQuery } from '@tanstack/react-query';

export const BLACK_FRIDAY_STUDENTS_REPORT_QUERY_KEY = [
  'blackFridayStudentsReport',
] as const;

export interface UseBlackFridayStudentsReportQueryReturn {
  blackFridayStudentsReportQuery: UseQueryResult<BlackFridayStudent[]>;
}

export function useBlackFridayStudentsReportQuery(): UseBlackFridayStudentsReportQueryReturn {
  const adapter = useAdminReportsAdapter();
  const { isAdmin } = useAuthAdapter();

  // Admins edit these rows, so the report refetches every time its section
  // is opened rather than serving what an earlier visit loaded.
  const blackFridayStudentsReportQuery = useQuery({
    queryKey: BLACK_FRIDAY_STUDENTS_REPORT_QUERY_KEY,
    queryFn: () => adapter.getBlackFridayStudentsReport(),
    staleTime: 0,
    refetchOnMount: 'always',
    enabled: isAdmin,
  });

  return { blackFridayStudentsReportQuery };
}
