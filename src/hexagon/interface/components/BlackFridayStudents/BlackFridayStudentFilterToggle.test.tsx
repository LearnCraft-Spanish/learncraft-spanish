import { BlackFridayStudentFilterToggle } from '@interface/components/BlackFridayStudents/BlackFridayStudentFilterToggle';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

describe('black friday student filter toggle', () => {
  it('offers All, Not started and Started, and marks the selected one', () => {
    render(
      <BlackFridayStudentFilterToggle filter="notStarted" onSelect={vi.fn()} />,
    );

    const group = screen.getByRole('group', { name: 'Filter students' });
    expect(
      within(group)
        .getAllByRole('button')
        .map((button) => [
          button.textContent,
          button.getAttribute('aria-pressed'),
        ]),
    ).toEqual([
      ['All', 'false'],
      ['Not started', 'true'],
      ['Started', 'false'],
    ]);
  });

  it.each([
    { label: 'All', filter: 'all' },
    { label: 'Not started', filter: 'notStarted' },
    { label: 'Started', filter: 'started' },
  ] as const)('selects $filter on $label', ({ label, filter }) => {
    const onSelect = vi.fn();
    render(
      <BlackFridayStudentFilterToggle
        filter={filter === 'all' ? 'started' : 'all'}
        onSelect={onSelect}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: label }));

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(filter);
  });
});
