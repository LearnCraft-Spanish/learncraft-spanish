import type { JSX } from 'react';
import { useBlackFridayStudentsReport } from '@application/useCases/useBlackFridayStudentsReport';
import { BlackFridayStudentFilterToggle } from '@interface/components/BlackFridayStudents/BlackFridayStudentFilterToggle';
import { BlackFridayStudentsTable } from '@interface/components/BlackFridayStudents/BlackFridayStudentsTable';
import SectionHeader from '@interface/components/general/SectionHeader/SectionHeader';
import { InlineLoading } from '@interface/components/Loading';
import styles from './BlackFridayStudentsOpenReport.module.scss';

export interface BlackFridayStudentsOpenReportProps {
  title: string;
  onClose: () => void;
}

export function BlackFridayStudentsOpenReport({
  title,
  onClose,
}: BlackFridayStudentsOpenReportProps): JSX.Element {
  const {
    isLoading,
    isError,
    isSuccess,
    filter,
    setFilter,
    rows,
    countLabel,
    setStarted,
    setStartDate,
    save,
    discard,
  } = useBlackFridayStudentsReport();

  return (
    <>
      <SectionHeader
        title={title}
        isOpen
        openFunction={onClose}
        button={
          <BlackFridayStudentFilterToggle
            filter={filter}
            onSelect={setFilter}
          />
        }
      />
      {isLoading && (
        <InlineLoading message="Loading Black Friday students..." />
      )}
      {isError && (
        <p className={styles.error} role="alert">
          Could not load this report.
        </p>
      )}
      {isSuccess && (
        <>
          <p className={styles.count}>{countLabel}</p>
          <BlackFridayStudentsTable
            rows={rows}
            onSetStarted={setStarted}
            onSetStartDate={setStartDate}
            onSave={save}
            onDiscard={discard}
          />
        </>
      )}
    </>
  );
}
