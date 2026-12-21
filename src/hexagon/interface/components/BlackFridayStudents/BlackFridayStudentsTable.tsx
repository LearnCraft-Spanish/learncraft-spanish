import type { BlackFridayStudentRow } from '@application/useCases/useBlackFridayStudentsReport';
import type { JSX } from 'react';
import { Button } from '@interface/components/general/Buttons';
import { Checkbox } from '@interface/components/general/Checkbox';
import styles from './BlackFridayStudentsTable.module.scss';

const CAPTION = 'Black Friday Students';

export interface BlackFridayStudentsTableProps {
  rows: BlackFridayStudentRow[];
  onSetStarted: (studentId: number, started: boolean) => void;
  onSetStartDate: (studentId: number, startDate: string) => void;
  onSave: (studentId: number) => Promise<void>;
  onDiscard: (studentId: number) => void;
}

interface BlackFridayStudentTableRowProps extends Omit<
  BlackFridayStudentsTableProps,
  'rows'
> {
  row: BlackFridayStudentRow;
}

function BlackFridayStudentTableRow({
  row,
  onSetStarted,
  onSetStartDate,
  onSave,
  onDiscard,
}: BlackFridayStudentTableRowProps): JSX.Element {
  const startedId = `black-friday-started-${row.studentId}`;
  const dateId = `black-friday-date-${row.studentId}`;

  return (
    <tr>
      <td>
        <span className={styles.name}>{row.name}</span>
        {row.email !== null && (
          <span className={styles.secondary}>{row.email}</span>
        )}
      </td>
      <td>
        <span>{row.lessonName}</span>
        {row.lessonAsOf !== null && (
          <span className={styles.secondary}>{row.lessonAsOf}</span>
        )}
      </td>
      <td>
        <Checkbox
          id={startedId}
          checked={row.started}
          onChange={(checked) => onSetStarted(row.studentId, checked)}
          label={`Started Conversation Groups: ${row.name}`}
          labelHidden
          disabled={row.isSaving}
        />
      </td>
      <td>
        <input
          id={dateId}
          type="date"
          className={styles.dateInput}
          aria-label={`Conversation Group start date: ${row.name}`}
          value={row.startDate}
          onChange={(event) =>
            onSetStartDate(row.studentId, event.target.value)
          }
          disabled={!row.isStartDateEditable || row.isSaving}
        />
      </td>
      <td>
        <div className={styles.actions}>
          <Button
            size="sm"
            disabled={!row.isChanged || row.isSaving}
            onClick={() => void onSave(row.studentId)}
          >
            {row.isSaving ? 'Saving...' : 'Save'}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={!row.isChanged || row.isSaving}
            onClick={() => onDiscard(row.studentId)}
          >
            Discard
          </Button>
        </div>
        {row.saveError !== null && (
          <p className={styles.saveError} role="alert">
            {row.saveError}
          </p>
        )}
      </td>
    </tr>
  );
}

export function BlackFridayStudentsTable({
  rows,
  onSetStarted,
  onSetStartDate,
  onSave,
  onDiscard,
}: BlackFridayStudentsTableProps): JSX.Element {
  if (rows.length === 0) {
    return <p className={styles.empty}>No records found</p>;
  }

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <caption className={styles.caption}>{CAPTION}</caption>
        <thead>
          <tr>
            <th scope="col">Student</th>
            <th scope="col">Current lesson</th>
            <th scope="col">Started Conversation Groups</th>
            <th scope="col">Start date</th>
            <th scope="col">
              <span className={styles.visuallyHidden}>Save changes</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <BlackFridayStudentTableRow
              key={row.studentId}
              row={row}
              onSetStarted={onSetStarted}
              onSetStartDate={onSetStartDate}
              onSave={onSave}
              onDiscard={onDiscard}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
