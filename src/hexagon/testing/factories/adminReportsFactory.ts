import {
  activeMembershipsByCourseSchema,
  activeMembershipSummarySchema,
  assignmentsCompletedByWeekSchema,
  blackFridayStudentSchema,
  coachCapacityReportRowSchema,
  coachCapacitySettingsSchema,
  coachSummaryDrilldownSchema,
  coachSummarySchema,
  groupCallsByCoachSchema,
  lapsedLongTermCoachingStudentSchema,
  leadsToReEngageSchema,
  membershipsByCoachSchema,
  weeklyTimeCommitmentByCoachSchema,
} from '@learncraft-spanish/shared';
import {
  createZodFactory,
  createZodListFactory,
} from '@testing/utils/factoryTools';

export const createMockActiveMembershipsByCourse = createZodFactory(
  activeMembershipsByCourseSchema,
);
export const createMockActiveMembershipsByCourseList = createZodListFactory(
  activeMembershipsByCourseSchema,
);

export const createMockActiveMembershipSummary = createZodFactory(
  activeMembershipSummarySchema,
);
export const createMockActiveMembershipSummaryList = createZodListFactory(
  activeMembershipSummarySchema,
);

export const createMockMembershipsByCoach = createZodFactory(
  membershipsByCoachSchema,
);
export const createMockMembershipsByCoachList = createZodListFactory(
  membershipsByCoachSchema,
);

export const createMockAssignmentsCompletedByWeek = createZodFactory(
  assignmentsCompletedByWeekSchema,
);
export const createMockAssignmentsCompletedByWeekList = createZodListFactory(
  assignmentsCompletedByWeekSchema,
);

export const createMockCoachSummary = createZodFactory(coachSummarySchema);
export const createMockCoachSummaryList =
  createZodListFactory(coachSummarySchema);

export const createMockCoachSummaryDrilldown = createZodFactory(
  coachSummaryDrilldownSchema,
);
export const createMockCoachSummaryDrilldownList = createZodListFactory(
  coachSummaryDrilldownSchema,
);

export const createMockGroupCallsByCoach = createZodFactory(
  groupCallsByCoachSchema,
);
export const createMockGroupCallsByCoachList = createZodListFactory(
  groupCallsByCoachSchema,
);

export const createMockWeeklyTimeCommitmentByCoach = createZodFactory(
  weeklyTimeCommitmentByCoachSchema,
);
export const createMockWeeklyTimeCommitmentByCoachList = createZodListFactory(
  weeklyTimeCommitmentByCoachSchema,
);

export const createMockCoachCapacitySettings = createZodFactory(
  coachCapacitySettingsSchema,
);

export const createMockCoachCapacityReportRow = createZodFactory(
  coachCapacityReportRowSchema,
);
export const createMockCoachCapacityReportRowList = createZodListFactory(
  coachCapacityReportRowSchema,
);

export const createMockLeadsToReEngage = createZodFactory(
  leadsToReEngageSchema,
);
export const createMockLeadsToReEngageList = createZodListFactory(
  leadsToReEngageSchema,
);

export const createMockLapsedLongTermCoachingStudent = createZodFactory(
  lapsedLongTermCoachingStudentSchema,
);
export const createMockLapsedLongTermCoachingStudentList = createZodListFactory(
  lapsedLongTermCoachingStudentSchema,
);

export const createMockBlackFridayStudent = createZodFactory(
  blackFridayStudentSchema,
);
export const createMockBlackFridayStudentList = createZodListFactory(
  blackFridayStudentSchema,
);
