import type {
  AdminReportsPort,
  UpdateBlackFridayStudentCommand,
  UpdateCoachCapacitySettingsCommand,
} from '@application/ports/AdminReports/adminReportsPort';
import type { AuthPort } from '@application/ports/authPort';
import type {
  ActiveMembershipsByCourse,
  AssignmentsCompletedByWeek,
  BlackFridayStudent,
  CoachCapacityReportRow,
  CoachCapacitySettings,
  CoachSummary,
  CoachSummaryDrilldown,
  GroupCallsByCoach,
  LapsedLongTermCoachingStudent,
  LeadsToReEngage,
  MembershipsByCoach,
  PrivateCallsByCoach,
  WeeklyTimeCommitmentByCoach,
} from '@learncraft-spanish/shared';
import { apiErrorMessage } from '@infrastructure/http/apiErrorMessage';
import { createHttpClient } from '@infrastructure/http/client';
import {
  getActiveMembershipsReportEndpoint,
  getAssignmentsCompletedByWeekReportEndpoint,
  getBlackFridayStudentsReportEndpoint,
  getCoachCapacityTodayReportEndpoint,
  getCoachCapacityTwoWeeksOutReportEndpoint,
  getDropoutsByLevelReportEndpoint,
  getGroupCallsByCoachReportEndpoint,
  getLapsedLongTermCoachingStudentsReportEndpoint,
  getLastWeekCoachSummaryReportEndpoint,
  getLeadsToReEngageReportEndpoint,
  getMembershipsByCoachCurrentReportEndpoint,
  getMembershipsByCoachTwoWeeksOutReportEndpoint,
  getMembershipsBySalariedCoachCurrentReportEndpoint,
  getMembershipsBySalariedCoachTwoWeeksOutReportEndpoint,
  getPrivateCallsByCoachReportEndpoint,
  getWeeklyCoachSummaryReportEndpoint,
  getWeeklyTimeCommitmentByCoachReportEndpoint,
  getWeeksDrilldownReportEndpoint,
  updateBlackFridayStudentEndpoint,
  updateCoachCapacitySettingsEndpoint,
} from '@learncraft-spanish/shared';

export function createAdminReportsInfrastructure(
  apiUrl: string,
  auth: AuthPort,
): AdminReportsPort {
  const httpClient = createHttpClient(apiUrl, auth);
  return {
    getMembershipsByCoachCurrentReport: () =>
      httpClient.get<MembershipsByCoach[]>(
        getMembershipsByCoachCurrentReportEndpoint.path,
        getMembershipsByCoachCurrentReportEndpoint.requiredScopes,
      ),
    getMembershipsByCoachTwoWeeksOutReport: () =>
      httpClient.get<MembershipsByCoach[]>(
        getMembershipsByCoachTwoWeeksOutReportEndpoint.path,
        getMembershipsByCoachTwoWeeksOutReportEndpoint.requiredScopes,
      ),
    getMembershipsBySalariedCoachCurrentReport: () =>
      httpClient.get<MembershipsByCoach[]>(
        getMembershipsBySalariedCoachCurrentReportEndpoint.path,
        getMembershipsBySalariedCoachCurrentReportEndpoint.requiredScopes,
      ),
    getMembershipsBySalariedCoachTwoWeeksOutReport: () =>
      httpClient.get<MembershipsByCoach[]>(
        getMembershipsBySalariedCoachTwoWeeksOutReportEndpoint.path,
        getMembershipsBySalariedCoachTwoWeeksOutReportEndpoint.requiredScopes,
      ),
    getAssignmentsCompletedByWeekReport: (weekStarts: string) =>
      httpClient.get<AssignmentsCompletedByWeek[]>(
        getAssignmentsCompletedByWeekReportEndpoint.path,
        getAssignmentsCompletedByWeekReportEndpoint.requiredScopes,
        {
          params: {
            startDate: weekStarts,
          },
        },
      ),
    getWeeklyCoachSummaryReport: () =>
      httpClient.get<CoachSummary[]>(
        getWeeklyCoachSummaryReportEndpoint.path,
        getWeeklyCoachSummaryReportEndpoint.requiredScopes,
      ),
    getLastWeekCoachSummaryReport: () =>
      httpClient.get<CoachSummary[]>(
        getLastWeekCoachSummaryReportEndpoint.path,
        getLastWeekCoachSummaryReportEndpoint.requiredScopes,
      ),
    getWeeksDrilldownReport: (
      coachName: string,
      report: 'Weekly Coach Summary' | 'Last Week Coach Summary',
    ) =>
      httpClient.get<CoachSummaryDrilldown[]>(
        getWeeksDrilldownReportEndpoint.path,
        getWeeksDrilldownReportEndpoint.requiredScopes,
        {
          params: { coachName, report },
        },
      ),
    getPrivateCallsByCoachReport: () =>
      httpClient.get<PrivateCallsByCoach[]>(
        getPrivateCallsByCoachReportEndpoint.path,
        getPrivateCallsByCoachReportEndpoint.requiredScopes,
      ),
    getGroupCallsByCoachReport: () =>
      httpClient.get<GroupCallsByCoach[]>(
        getGroupCallsByCoachReportEndpoint.path,
        getGroupCallsByCoachReportEndpoint.requiredScopes,
      ),
    getActiveMembershipsReport: () =>
      httpClient.get<ActiveMembershipsByCourse[]>(
        getActiveMembershipsReportEndpoint.path,
        getActiveMembershipsReportEndpoint.requiredScopes,
      ),
    getDropoutsByLevelReport: () =>
      httpClient.get<ActiveMembershipsByCourse[]>(
        getDropoutsByLevelReportEndpoint.path,
        getDropoutsByLevelReportEndpoint.requiredScopes,
      ),
    getWeeklyTimeCommitmentByCoachReport: () =>
      httpClient.get<WeeklyTimeCommitmentByCoach[]>(
        getWeeklyTimeCommitmentByCoachReportEndpoint.path,
        getWeeklyTimeCommitmentByCoachReportEndpoint.requiredScopes,
      ),
    getLeadsToReEngageReport: () =>
      httpClient.get<LeadsToReEngage[]>(
        getLeadsToReEngageReportEndpoint.path,
        getLeadsToReEngageReportEndpoint.requiredScopes,
      ),
    getLapsedLongTermCoachingStudentsReport: () =>
      httpClient.get<LapsedLongTermCoachingStudent[]>(
        getLapsedLongTermCoachingStudentsReportEndpoint.path,
        getLapsedLongTermCoachingStudentsReportEndpoint.requiredScopes,
      ),
    getCoachCapacityTodayReport: () =>
      httpClient.get<CoachCapacityReportRow[]>(
        getCoachCapacityTodayReportEndpoint.path,
        getCoachCapacityTodayReportEndpoint.requiredScopes,
      ),
    getCoachCapacityTwoWeeksOutReport: () =>
      httpClient.get<CoachCapacityReportRow[]>(
        getCoachCapacityTwoWeeksOutReportEndpoint.path,
        getCoachCapacityTwoWeeksOutReportEndpoint.requiredScopes,
      ),
    updateCoachCapacitySettings: (
      command: UpdateCoachCapacitySettingsCommand,
    ) =>
      httpClient.put<CoachCapacitySettings>(
        updateCoachCapacitySettingsEndpoint.path,
        updateCoachCapacitySettingsEndpoint.requiredScopes,
        command,
      ),
    getBlackFridayStudentsReport: () =>
      httpClient.get<BlackFridayStudent[]>(
        getBlackFridayStudentsReportEndpoint.path,
        getBlackFridayStudentsReportEndpoint.requiredScopes,
      ),
    // Answers 404 when the student is not on the list. The API's own message
    // is what the admin sees, so it replaces the HTTP client's generic one.
    updateBlackFridayStudent: async (
      command: UpdateBlackFridayStudentCommand,
    ) => {
      try {
        return await httpClient.put<BlackFridayStudent>(
          updateBlackFridayStudentEndpoint.path,
          updateBlackFridayStudentEndpoint.requiredScopes,
          command,
        );
      } catch (error) {
        throw new Error(
          apiErrorMessage(error, 'Could not save this Black Friday student'),
        );
      }
    },
  };
}
