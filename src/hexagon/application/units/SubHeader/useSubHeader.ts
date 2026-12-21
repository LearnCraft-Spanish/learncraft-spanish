import type { UseActiveStudentReturnType } from '@application/coordinators/hooks/types';
import type { Dispatch, SetStateAction } from 'react';
import { useAuthAdapter } from '@application/adapters/authAdapter';
import { useActiveStudent } from '@application/coordinators/hooks/useActiveStudent';
import { useMemo, useState } from 'react';

export interface UseSubHeaderResult {
  authLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isCoach: boolean;
  appUser: UseActiveStudentReturnType['appUser'];
  isOwnUser: boolean;
  activeStudentLoading: boolean;
  studentSelectorOpen: boolean;
  setStudentSelectorOpen: Dispatch<SetStateAction<boolean>>;
  clearSelection: () => void;
  freeUser: boolean;
  notLoggedIn: boolean;
  loggingIn: boolean;
  studentUser: boolean | null;
  isCoachOrAdmin: boolean;
}

export default function useSubHeader(): UseSubHeaderResult {
  const {
    isLoading: authLoading,
    isAuthenticated,
    isAdmin,
    isCoach,
  } = useAuthAdapter();

  const {
    appUser,
    isOwnUser,
    isLoading: activeStudentLoading,
    changeActiveStudent,
  } = useActiveStudent();

  const [studentSelectorOpen, setStudentSelectorOpen] = useState(false);

  function clearSelection(): void {
    // Clear active student selection
    changeActiveStudent(null);
    setStudentSelectorOpen(false);
  }

  // Helper booleans
  const freeUser = useMemo(() => {
    return (
      isAuthenticated &&
      !appUser &&
      !activeStudentLoading &&
      !(isAdmin || isCoach)
    );
  }, [isAuthenticated, appUser, activeStudentLoading, isAdmin, isCoach]);

  const notLoggedIn = useMemo(() => {
    return !authLoading && !isAuthenticated;
  }, [authLoading, isAuthenticated]);

  const loggingIn = useMemo(() => authLoading, [authLoading]);

  const studentUser = useMemo(() => {
    return (
      isAuthenticated &&
      appUser &&
      !activeStudentLoading &&
      !(isAdmin || isCoach)
    );
  }, [isAuthenticated, appUser, activeStudentLoading, isAdmin, isCoach]);

  const isCoachOrAdmin = useMemo(() => {
    return isAdmin || isCoach;
  }, [isAdmin, isCoach]);
  return {
    authLoading,
    isAuthenticated,
    isAdmin,
    isCoach,
    appUser,
    isOwnUser,
    activeStudentLoading,
    studentSelectorOpen,
    setStudentSelectorOpen,
    clearSelection,

    freeUser,
    notLoggedIn,
    loggingIn,
    studentUser,
    isCoachOrAdmin,
  };
}
