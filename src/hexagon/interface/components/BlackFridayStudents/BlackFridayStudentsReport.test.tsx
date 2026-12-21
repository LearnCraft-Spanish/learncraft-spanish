import type { BlackFridayStudent } from '@learncraft-spanish/shared';
import {
  mockAdminReportsAdapter,
  overrideMockAdminReportsAdapter,
} from '@application/adapters/AdminReports/adminReportsAdapter.mock';
import { overrideMockAuthAdapter } from '@application/adapters/authAdapter.mock';
import { BlackFridayStudentsReport } from '@interface/components/BlackFridayStudents';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { createMockBlackFridayStudent } from '@testing/factories/adminReportsFactory';
import { TestQueryClientProvider } from '@testing/providers/TestQueryClientProvider';
import { afterEach, describe, expect, it, vi } from 'vitest';

const TITLE = 'Black Friday Students';

const ana = createMockBlackFridayStudent({
  studentId: 1,
  fullName: 'Ana Not Started',
  email: 'ana@example.test',
  currentLessonName: 'Lesson 12',
  currentLessonWeekStarts: '2026-01-04',
  conversationGroupStarted: false,
  conversationGroupStartDate: null,
});
const beto = createMockBlackFridayStudent({
  studentId: 2,
  fullName: 'Beto Started',
  email: 'beto@example.test',
  currentLessonName: null,
  currentLessonWeekStarts: null,
  conversationGroupStarted: true,
  conversationGroupStartDate: '2026-01-15',
});
const cleo = createMockBlackFridayStudent({
  studentId: 3,
  fullName: 'Cleo Not Started',
  email: 'cleo@example.test',
  currentLessonName: 'Lesson 3',
  currentLessonWeekStarts: '2025-12-28',
  conversationGroupStarted: false,
  conversationGroupStartDate: null,
});

/** Serves `rows` and applies saves to them, the way the API would */
function serveReport(rows: BlackFridayStudent[] = [ana, beto, cleo]): void {
  let current = rows;
  overrideMockAdminReportsAdapter({
    getBlackFridayStudentsReport: async () => current,
    updateBlackFridayStudent: async (command) => {
      const existing = current.find(
        (row) => row.studentId === command.studentId,
      );
      if (!existing) throw new Error('Student is not on the list');
      const saved = { ...existing, ...command };
      current = current.map((row) =>
        row.studentId === saved.studentId ? saved : row,
      );
      return saved;
    },
  });
}

async function openReport(): Promise<void> {
  render(<BlackFridayStudentsReport />, { wrapper: TestQueryClientProvider });
  fireEvent.click(screen.getByRole('heading', { name: TITLE }));
  await screen.findByText('Ana Not Started');
}

function checkboxFor(name: string): HTMLInputElement {
  return screen.getByRole('checkbox', {
    name: `Started Conversation Groups: ${name}`,
  });
}

function dateFor(name: string): HTMLInputElement {
  return screen.getByLabelText(`Conversation Group start date: ${name}`);
}

function rowFor(name: string): HTMLElement {
  const row = screen.getByText(name).closest('tr');
  if (!row) throw new Error(`No row for ${name}`);
  return row;
}

function visibleNames(): string[] {
  return screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0].textContent ?? '');
}

describe('blackFridayStudentsReport', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the report collapsed and loads nothing until it is opened', () => {
    serveReport();
    render(<BlackFridayStudentsReport />, { wrapper: TestQueryClientProvider });

    expect(screen.getByRole('heading', { name: TITLE })).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(
      mockAdminReportsAdapter.getBlackFridayStudentsReport,
    ).not.toHaveBeenCalled();
  });

  it('shows each student with their lesson, status, and date', async () => {
    serveReport();
    await openReport();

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
    expect(checkboxFor('Ana Not Started')).not.toBeChecked();
    expect(dateFor('Ana Not Started')).toHaveValue('');
    expect(within(rowFor('Beto Started')).getByText('—')).toBeInTheDocument();
    expect(checkboxFor('Beto Started')).toBeChecked();
    expect(dateFor('Beto Started')).toHaveValue('2026-01-15');
    expect(screen.getByText('3 students')).toBeInTheDocument();
  });

  it('shows a message when the report is empty', async () => {
    serveReport([]);
    render(<BlackFridayStudentsReport />, { wrapper: TestQueryClientProvider });
    fireEvent.click(screen.getByRole('heading', { name: TITLE }));

    expect(await screen.findByText('No records found')).toBeInTheDocument();
  });

  it('shows an error when the report cannot be loaded', async () => {
    overrideMockAdminReportsAdapter({
      getBlackFridayStudentsReport: async () => {
        throw new Error('Network Error');
      },
    });
    render(<BlackFridayStudentsReport />, { wrapper: TestQueryClientProvider });
    fireEvent.click(screen.getByRole('heading', { name: TITLE }));

    expect(
      await screen.findByText('Could not load this report.'),
    ).toBeInTheDocument();
  });

  it('shows a non-admin no report and loads nothing', async () => {
    overrideMockAuthAdapter({ isAdmin: false });
    serveReport();
    render(<BlackFridayStudentsReport />, { wrapper: TestQueryClientProvider });
    fireEvent.click(screen.getByRole('heading', { name: TITLE }));

    // The section opens, so wait for its filter toggle, then check that the
    // report never loaded: no request, no table, no count, no loading or error.
    await waitFor(() =>
      expect(
        screen.getByRole('group', { name: 'Filter students' }),
      ).toBeVisible(),
    );
    expect(
      mockAdminReportsAdapter.getBlackFridayStudentsReport,
    ).not.toHaveBeenCalled();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.queryByText(/students?$/)).not.toBeInTheDocument();
    expect(screen.queryByText('No records found')).not.toBeInTheDocument();
    expect(screen.queryByText(/Loading/)).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  describe('filters', () => {
    it('starts on All', async () => {
      serveReport();
      await openReport();

      expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      expect(visibleNames()).toHaveLength(3);
    });

    it('shows only students who have not started on Not started', async () => {
      serveReport();
      await openReport();

      fireEvent.click(screen.getByRole('button', { name: 'Not started' }));

      expect(
        screen.getByRole('button', { name: 'Not started' }),
      ).toHaveAttribute('aria-pressed', 'true');
      expect(screen.queryByText('Beto Started')).not.toBeInTheDocument();
      expect(screen.getByText('Ana Not Started')).toBeInTheDocument();
      expect(screen.getByText('Cleo Not Started')).toBeInTheDocument();
      expect(screen.getByText('2 of 3 students')).toBeInTheDocument();
    });

    it('shows only students who have started on Started', async () => {
      serveReport();
      await openReport();

      fireEvent.click(screen.getByRole('button', { name: 'Started' }));

      expect(screen.getByText('Beto Started')).toBeInTheDocument();
      expect(screen.queryByText('Ana Not Started')).not.toBeInTheDocument();
      expect(screen.queryByText('Cleo Not Started')).not.toBeInTheDocument();
      expect(screen.getByText('1 of 3 students')).toBeInTheDocument();
    });

    it('goes back to every student on All', async () => {
      serveReport();
      await openReport();
      fireEvent.click(screen.getByRole('button', { name: 'Started' }));

      fireEvent.click(screen.getByRole('button', { name: 'All' }));

      expect(screen.getByText('3 students')).toBeInTheDocument();
    });
  });

  describe('editing', () => {
    it('sets the date to today when the box is ticked with no date', async () => {
      serveReport();
      await openReport();
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date(2026, 4, 6, 10, 30));

      fireEvent.click(checkboxFor('Ana Not Started'));

      expect(checkboxFor('Ana Not Started')).toBeChecked();
      expect(dateFor('Ana Not Started')).toHaveValue('2026-05-06');
    });

    it('lets the admin change the date after ticking', async () => {
      serveReport();
      await openReport();
      fireEvent.click(checkboxFor('Ana Not Started'));

      fireEvent.change(dateFor('Ana Not Started'), {
        target: { value: '2026-02-01' },
      });

      expect(dateFor('Ana Not Started')).toHaveValue('2026-02-01');
    });

    it('clears the date when the box is unticked', async () => {
      serveReport();
      await openReport();

      fireEvent.click(checkboxFor('Beto Started'));

      expect(checkboxFor('Beto Started')).not.toBeChecked();
      expect(dateFor('Beto Started')).toHaveValue('');
    });

    it('only lets the date be edited while the box is ticked', async () => {
      serveReport();
      await openReport();

      expect(dateFor('Ana Not Started')).toBeDisabled();
      expect(dateFor('Beto Started')).toBeEnabled();

      fireEvent.click(checkboxFor('Ana Not Started'));
      expect(dateFor('Ana Not Started')).toBeEnabled();

      fireEvent.click(checkboxFor('Beto Started'));
      expect(dateFor('Beto Started')).toBeDisabled();
    });

    it('offers Save and Discard only for a row that was changed', async () => {
      serveReport();
      await openReport();
      const anaRow = within(rowFor('Ana Not Started'));
      expect(anaRow.getByRole('button', { name: 'Save' })).toBeDisabled();

      fireEvent.click(checkboxFor('Ana Not Started'));

      expect(anaRow.getByRole('button', { name: 'Save' })).toBeEnabled();
      expect(
        within(rowFor('Cleo Not Started')).getByRole('button', {
          name: 'Save',
        }),
      ).toBeDisabled();

      fireEvent.click(anaRow.getByRole('button', { name: 'Discard' }));

      expect(checkboxFor('Ana Not Started')).not.toBeChecked();
      expect(anaRow.getByRole('button', { name: 'Save' })).toBeDisabled();
    });
  });

  describe('saving', () => {
    it('saves a ticked box and its date, then refetches the report', async () => {
      serveReport();
      await openReport();
      expect(
        mockAdminReportsAdapter.getBlackFridayStudentsReport,
      ).toHaveBeenCalledOnce();
      fireEvent.click(checkboxFor('Ana Not Started'));
      fireEvent.change(dateFor('Ana Not Started'), {
        target: { value: '2026-02-01' },
      });

      fireEvent.click(
        within(rowFor('Ana Not Started')).getByRole('button', { name: 'Save' }),
      );

      await waitFor(() =>
        expect(
          mockAdminReportsAdapter.updateBlackFridayStudent,
        ).toHaveBeenCalledExactlyOnceWith({
          studentId: 1,
          conversationGroupStarted: true,
          conversationGroupStartDate: '2026-02-01',
        }),
      );
      await waitFor(() =>
        expect(
          mockAdminReportsAdapter.getBlackFridayStudentsReport,
        ).toHaveBeenCalledTimes(2),
      );
      await waitFor(() =>
        expect(
          within(rowFor('Ana Not Started')).getByRole('button', {
            name: 'Save',
          }),
        ).toBeDisabled(),
      );
      expect(checkboxFor('Ana Not Started')).toBeChecked();
      expect(dateFor('Ana Not Started')).toHaveValue('2026-02-01');
    });

    it('saves an unticked box with no date', async () => {
      serveReport();
      await openReport();
      fireEvent.click(checkboxFor('Beto Started'));

      fireEvent.click(
        within(rowFor('Beto Started')).getByRole('button', { name: 'Save' }),
      );

      await waitFor(() =>
        expect(
          mockAdminReportsAdapter.updateBlackFridayStudent,
        ).toHaveBeenCalledExactlyOnceWith({
          studentId: 2,
          conversationGroupStarted: false,
          conversationGroupStartDate: null,
        }),
      );
      await waitFor(() =>
        expect(
          mockAdminReportsAdapter.getBlackFridayStudentsReport,
        ).toHaveBeenCalledTimes(2),
      );
      expect(checkboxFor('Beto Started')).not.toBeChecked();
      expect(dateFor('Beto Started')).toHaveValue('');
    });

    it('moves a saved student to the other filter', async () => {
      serveReport();
      await openReport();
      fireEvent.click(screen.getByRole('button', { name: 'Not started' }));
      fireEvent.click(checkboxFor('Ana Not Started'));

      fireEvent.click(
        within(rowFor('Ana Not Started')).getByRole('button', { name: 'Save' }),
      );

      await waitFor(() =>
        expect(screen.queryByText('Ana Not Started')).not.toBeInTheDocument(),
      );
      expect(screen.getByText('Cleo Not Started')).toBeInTheDocument();
    });

    it('locks the row and shows Saving... until the save finishes', async () => {
      serveReport();
      let finishSave!: () => void;
      overrideMockAdminReportsAdapter({
        updateBlackFridayStudent: (command) =>
          new Promise((resolve) => {
            finishSave = () =>
              resolve(createMockBlackFridayStudent({ ...ana, ...command }));
          }),
      });
      await openReport();
      fireEvent.click(checkboxFor('Ana Not Started'));
      const anaRow = within(rowFor('Ana Not Started'));

      fireEvent.click(anaRow.getByRole('button', { name: 'Save' }));

      expect(
        await anaRow.findByRole('button', { name: 'Saving...' }),
      ).toBeDisabled();
      expect(anaRow.getByRole('button', { name: 'Discard' })).toBeDisabled();
      expect(checkboxFor('Ana Not Started')).toBeDisabled();
      expect(dateFor('Ana Not Started')).toBeDisabled();
      expect(
        within(rowFor('Cleo Not Started')).getByRole('checkbox'),
      ).toBeEnabled();

      finishSave();

      await waitFor(() =>
        expect(
          anaRow.queryByRole('button', { name: 'Saving...' }),
        ).not.toBeInTheDocument(),
      );
      expect(checkboxFor('Ana Not Started')).toBeEnabled();
    });

    it('shows the API error and keeps the edit when a save fails', async () => {
      serveReport();
      overrideMockAdminReportsAdapter({
        updateBlackFridayStudent: async () => {
          throw new Error('Student is not on the Black Friday list');
        },
      });
      await openReport();
      fireEvent.click(checkboxFor('Ana Not Started'));

      fireEvent.click(
        within(rowFor('Ana Not Started')).getByRole('button', { name: 'Save' }),
      );

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Could not save Ana Not Started: Student is not on the Black Friday list',
      );
      expect(checkboxFor('Ana Not Started')).toBeChecked();
      expect(
        within(rowFor('Ana Not Started')).getByRole('button', { name: 'Save' }),
      ).toBeEnabled();
      expect(
        mockAdminReportsAdapter.getBlackFridayStudentsReport,
      ).toHaveBeenCalledOnce();
    });
  });
});
