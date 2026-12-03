import type { BlackFridayStudentRow } from '@application/useCases/useBlackFridayStudentsReport';
import type { BlackFridayStudentsTableProps } from '@interface/components/BlackFridayStudents/BlackFridayStudentsTable';
import { BlackFridayStudentsTable } from '@interface/components/BlackFridayStudents/BlackFridayStudentsTable';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

function createRow(
  overrides: Partial<BlackFridayStudentRow> = {},
): BlackFridayStudentRow {
  return {
    studentId: 1,
    name: 'Ana Not Started',
    email: 'ana@example.test',
    lessonName: 'Lesson 12',
    lessonAsOf: 'as of 1/4/2026',
    started: false,
    startDate: '',
    isStartDateEditable: false,
    isChanged: false,
    isSaving: false,
    saveError: null,
    ...overrides,
  };
}

const ana = createRow();
const beto = createRow({
  studentId: 2,
  name: 'Beto Started',
  email: null,
  lessonName: '—',
  lessonAsOf: null,
  started: true,
  startDate: '2026-01-15',
  isStartDateEditable: true,
});

function renderTable(overrides: Partial<BlackFridayStudentsTableProps> = {}) {
  return render(
    <BlackFridayStudentsTable
      rows={[ana, beto]}
      onSetStarted={vi.fn()}
      onSetStartDate={vi.fn()}
      onSave={vi.fn(async () => {})}
      onDiscard={vi.fn()}
      {...overrides}
    />,
  );
}

function rowFor(name: string): HTMLElement {
  const row = screen.getByText(name).closest('tr');
  if (!row) throw new Error(`No row for ${name}`);
  return row;
}

describe('black friday students table', () => {
  it('says so when there are no students to show', () => {
    renderTable({ rows: [] });

    expect(screen.getByText('No records found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('shows the student, lesson, status and date in their columns', () => {
    renderTable();

    expect(
      screen.getAllByRole('columnheader').map((header) => header.textContent),
    ).toEqual([
      'Student',
      'Current lesson',
      'Started Conversation Groups',
      'Start date',
      'Save changes',
    ]);
    const anaRow = within(rowFor('Ana Not Started'));
    expect(anaRow.getByText('ana@example.test')).toBeInTheDocument();
    expect(anaRow.getByText('Lesson 12')).toBeInTheDocument();
    expect(anaRow.getByText('as of 1/4/2026')).toBeInTheDocument();
    expect(
      screen.getByRole('checkbox', {
        name: 'Started Conversation Groups: Ana Not Started',
      }),
    ).not.toBeChecked();
    expect(
      screen.getByLabelText('Conversation Group start date: Ana Not Started'),
    ).toHaveValue('');
    const betoRow = within(rowFor('Beto Started'));
    expect(betoRow.getByText('—')).toBeInTheDocument();
    expect(betoRow.queryByText(/as of/)).not.toBeInTheDocument();
    expect(
      screen.getByLabelText('Conversation Group start date: Beto Started'),
    ).toHaveValue('2026-01-15');
  });

  it('only lets the date be edited when the row says it can be', () => {
    renderTable();

    expect(
      screen.getByLabelText('Conversation Group start date: Ana Not Started'),
    ).toBeDisabled();
    expect(
      screen.getByLabelText('Conversation Group start date: Beto Started'),
    ).toBeEnabled();
  });

  it('reports a ticked box and a changed date for the right student', () => {
    const onSetStarted = vi.fn();
    const onSetStartDate = vi.fn();
    renderTable({ onSetStarted, onSetStartDate });

    fireEvent.click(
      screen.getByRole('checkbox', {
        name: 'Started Conversation Groups: Ana Not Started',
      }),
    );
    fireEvent.change(
      screen.getByLabelText('Conversation Group start date: Beto Started'),
      { target: { value: '2026-02-01' } },
    );

    expect(onSetStarted).toHaveBeenCalledExactlyOnceWith(1, true);
    expect(onSetStartDate).toHaveBeenCalledExactlyOnceWith(2, '2026-02-01');
  });

  it('keeps Save and Discard off until the row is changed', () => {
    renderTable({
      rows: [ana, createRow({ studentId: 3, name: 'Cleo', isChanged: true })],
    });

    const anaRow = within(rowFor('Ana Not Started'));
    expect(anaRow.getByRole('button', { name: 'Save' })).toBeDisabled();
    expect(anaRow.getByRole('button', { name: 'Discard' })).toBeDisabled();
    const cleoRow = within(rowFor('Cleo'));
    expect(cleoRow.getByRole('button', { name: 'Save' })).toBeEnabled();
    expect(cleoRow.getByRole('button', { name: 'Discard' })).toBeEnabled();
  });

  it('saves and discards the changed student', () => {
    const onSave = vi.fn(async () => {});
    const onDiscard = vi.fn();
    renderTable({ rows: [createRow({ isChanged: true })], onSave, onDiscard });

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    fireEvent.click(screen.getByRole('button', { name: 'Discard' }));

    expect(onSave).toHaveBeenCalledExactlyOnceWith(1);
    expect(onDiscard).toHaveBeenCalledExactlyOnceWith(1);
  });

  it('shows Saving... and locks the row while it saves', () => {
    renderTable({
      rows: [
        createRow({
          started: true,
          startDate: '2026-02-01',
          isStartDateEditable: true,
          isChanged: true,
          isSaving: true,
        }),
      ],
    });

    expect(screen.getByRole('button', { name: 'Saving...' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Discard' })).toBeDisabled();
    expect(
      screen.getByRole('checkbox', {
        name: 'Started Conversation Groups: Ana Not Started',
      }),
    ).toBeDisabled();
    expect(
      screen.getByLabelText('Conversation Group start date: Ana Not Started'),
    ).toBeDisabled();
  });

  it('shows why a save failed under that row only', () => {
    renderTable({
      rows: [
        createRow({
          isChanged: true,
          saveError:
            'Could not save Ana Not Started: Student is not on the list',
        }),
        beto,
      ],
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Could not save Ana Not Started: Student is not on the list',
    );
    expect(within(rowFor('Beto Started')).queryByRole('alert')).toBeNull();
  });
});
