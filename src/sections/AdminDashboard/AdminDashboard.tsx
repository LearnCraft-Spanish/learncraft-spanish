import { BlackFridayStudentsReport } from '@interface/components/BlackFridayStudents';
import { CoachCapacityReport } from '@interface/components/CoachCapacity';
import { Loading } from '@interface/components/Loading';
import {
  ActiveMemberships,
  AssignmentsCompletedByWeek,
  CallsByCoach,
  DropoutsByLevel,
  LapsedLongTermCoachingStudentsReport,
  LeadsToReEngage,
  MembershipsByCoachReports,
  StudentsBySalariedCoach,
  WeeklySummaries,
  WeeklyTimeCommitmentByCoach,
} from 'src/components/AdminDashboard';
import useAdminDashboard from './useAdminDashboard';
import './AdminDashboard.scss';

export default function AdminDashboard() {
  const { isLoading, isError, isSuccess } = useAdminDashboard();

  return (
    <div className="admin-dashboard">
      {isLoading && <Loading message={'Loading Admin Dashboard...'} />}
      {isError && <div>Error</div>}
      {isSuccess && (
        <>
          <h2>Admin Dashboard</h2>
          <WeeklySummaries />
          <CallsByCoach />
          <StudentsBySalariedCoach />
          <MembershipsByCoachReports />
          <WeeklyTimeCommitmentByCoach />
          <CoachCapacityReport />
          <LeadsToReEngage />
          <div className="admin-dashboard-grid">
            <ActiveMemberships />
            <DropoutsByLevel />
            <AssignmentsCompletedByWeek />
          </div>
          <LapsedLongTermCoachingStudentsReport />
          <BlackFridayStudentsReport />
        </>
      )}
    </div>
  );
}
