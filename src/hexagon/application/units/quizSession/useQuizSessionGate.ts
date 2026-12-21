import type { QuizSessionStudentRole } from '@learncraft-spanish/shared';
import { useActiveStudent } from '@application/coordinators/hooks/useActiveStudent';

export interface UseQuizSessionGateReturn {
  /**
   * The app record id of the student whose sessions are recorded, or null
   * when nothing may be recorded.
   */
  userRecordId: number | null;
  /** The role to record sessions under, or null when nothing may be recorded. */
  studentRole: QuizSessionStudentRole | null;
}

/**
 * Who may have Quiz Sessions recorded: only a Student or Limited Student using
 * the app as themselves. Never a Free User, and never a coach or admin using
 * the app as a student.
 */
export function useQuizSessionGate(): UseQuizSessionGateReturn {
  const { appUser, isOwnUser } = useActiveStudent();

  if (
    !isOwnUser ||
    !appUser ||
    (appUser.studentRole !== 'student' && appUser.studentRole !== 'limited')
  ) {
    return { userRecordId: null, studentRole: null };
  }
  return { userRecordId: appUser.recordId, studentRole: appUser.studentRole };
}
