import type { AppUserAbbreviation } from '@learncraft-spanish/shared';
import type { Dispatch, SetStateAction } from 'react';
import { useActiveStudent } from '@application/coordinators/hooks/useActiveStudent';
import { useAppStudentList } from '@application/queries/useAppStudentList';
import { filterStudentsBySearch } from '@domain/studentAccess';
import { useCallback, useMemo, useState } from 'react';

export interface UseStudentSearchResult {
  searchStudentOptions: AppUserAbbreviation[];
  searchString: string;
  setSearchString: Dispatch<SetStateAction<string>>;
  selectStudent: (studentEmail: string | null) => void;
}

export default function useStudentSearch({
  closeMenu,
}: {
  closeMenu: () => void;
}): UseStudentSearchResult {
  const { changeActiveStudent } = useActiveStudent();
  const { appStudentList } = useAppStudentList();

  const [searchString, setSearchString] = useState('');

  const selectStudent = useCallback(
    (studentEmail: string | null) => {
      changeActiveStudent(studentEmail);
      setSearchString('');
      closeMenu();
    },
    [changeActiveStudent, closeMenu],
  );

  const searchStudentOptions = useMemo(
    () => filterStudentsBySearch(appStudentList ?? [], searchString),
    [appStudentList, searchString],
  );
  return {
    searchStudentOptions,
    searchString,
    setSearchString,
    selectStudent,
  };
}
