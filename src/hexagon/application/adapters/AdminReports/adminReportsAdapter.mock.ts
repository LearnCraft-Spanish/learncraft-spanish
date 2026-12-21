import type { AdminReportsPort } from '@application/ports/AdminReports/adminReportsPort';
import { createMockBlackFridayStudent } from '@testing/factories/adminReportsFactory';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

const defaultMockAdminReportsAdapter: AdminReportsPort = {
  getMembershipsByCoachCurrentReport: async () => [],
  getMembershipsByCoachTwoWeeksOutReport: async () => [],
  getMembershipsBySalariedCoachCurrentReport: async () => [],
  getMembershipsBySalariedCoachTwoWeeksOutReport: async () => [],
  getAssignmentsCompletedByWeekReport: async (_weekStarts: string) => [],
  getWeeklyCoachSummaryReport: async () => [],
  getLastWeekCoachSummaryReport: async () => [],
  getWeeksDrilldownReport: async () => [],
  getPrivateCallsByCoachReport: async () => [],
  getGroupCallsByCoachReport: async () => [],
  getActiveMembershipsReport: async () => [],
  getDropoutsByLevelReport: async () => [],
  getWeeklyTimeCommitmentByCoachReport: async () => [],
  getLeadsToReEngageReport: async () => [],
  getLapsedLongTermCoachingStudentsReport: async () => [],
  getCoachCapacityTodayReport: async () => [],
  getCoachCapacityTwoWeeksOutReport: async () => [],
  updateCoachCapacitySettings: async ({ settings }) => settings,
  getBlackFridayStudentsReport: async () => [],
  updateBlackFridayStudent: async (command) =>
    createMockBlackFridayStudent(command),
};

export const {
  mock: mockAdminReportsAdapter,
  override: overrideMockAdminReportsAdapter,
  reset: resetMockAdminReportsAdapter,
} = createOverrideableMock<AdminReportsPort>(defaultMockAdminReportsAdapter);

export default mockAdminReportsAdapter;
