import type { BlackFridayStudentFilter } from '@domain/functions/blackFridayStudents';
import type { JSX } from 'react';
import { BLACK_FRIDAY_STUDENT_FILTER_OPTIONS } from '@domain/functions/blackFridayStudents';
import styles from './BlackFridayStudentFilterToggle.module.scss';

export interface BlackFridayStudentFilterToggleProps {
  filter: BlackFridayStudentFilter;
  onSelect: (filter: BlackFridayStudentFilter) => void;
}

export function BlackFridayStudentFilterToggle({
  filter,
  onSelect,
}: BlackFridayStudentFilterToggleProps): JSX.Element {
  return (
    <div className={styles.root} role="group" aria-label="Filter students">
      {BLACK_FRIDAY_STUDENT_FILTER_OPTIONS.map((option) => {
        const selected = option.filter === filter;
        return (
          <button
            key={option.filter}
            type="button"
            className={selected ? styles.selected : styles.option}
            aria-pressed={selected}
            onClick={() => onSelect(option.filter)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
