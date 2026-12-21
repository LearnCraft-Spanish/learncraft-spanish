// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import { overrideMockVocabularyAdapter } from '@application/adapters/vocabularyAdapter.mock';
import DeleteVocabularyRecord from '@interface/components/VocabularyTable/DeleteVocabularyRecord';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { toast } from 'react-toastify';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('react-toastify', () => ({
  toast: { promise: vi.fn() },
}));

function renderDelete(queryClient = new QueryClient()) {
  render(
    <QueryClientProvider client={queryClient}>
      <DeleteVocabularyRecord recordId="12" />
    </QueryClientProvider>,
  );
  return queryClient;
}

async function confirmDelete(): Promise<void> {
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  await screen.findByText('Delete Vocabulary');
  fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));
}

/** The toast.promise options the component passed. */
function toastOptions(): {
  error: { render: (props: { data: unknown }) => string };
} {
  const call = vi.mocked(toast.promise).mock.calls[0];
  return call[1] as never;
}

describe('deleteVocabularyRecord', () => {
  beforeEach(() => {
    // The real toast handles a rejected promise itself; the stand-in must too.
    vi.mocked(toast.promise).mockImplementation((promise) => {
      Promise.resolve(promise).catch(() => {});
      return promise as never;
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('deletes only this vocabulary item', async () => {
    const deleteVocabulary = vi.fn().mockResolvedValue(1);
    overrideMockVocabularyAdapter({ deleteVocabulary });
    renderDelete();

    await confirmDelete();

    await waitFor(() => expect(deleteVocabulary).toHaveBeenCalledWith([12]));
  });

  it('refreshes the vocabulary lists after the delete, without a reload', async () => {
    overrideMockVocabularyAdapter({
      deleteVocabulary: vi.fn().mockResolvedValue(1),
    });
    const queryClient = renderDelete();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

    await confirmDelete();

    await waitFor(() =>
      expect(invalidate).toHaveBeenCalledWith({ queryKey: ['vocabulary'] }),
    );
  });

  it('shows the API message when the API refuses the delete', async () => {
    overrideMockVocabularyAdapter({
      deleteVocabulary: vi
        .fn()
        .mockRejectedValue(new Error('Vocabulary 12 is still in use')),
    });
    renderDelete();

    await confirmDelete();

    await waitFor(() => expect(toast.promise).toHaveBeenCalled());
    expect(
      toastOptions().error.render({
        data: new Error('Vocabulary 12 is still in use'),
      }),
    ).toBe('Vocabulary 12 is still in use');
  });

  it('falls back to the old text when the error has no message', async () => {
    overrideMockVocabularyAdapter({
      deleteVocabulary: vi.fn().mockResolvedValue(1),
    });
    renderDelete();

    await confirmDelete();

    await waitFor(() => expect(toast.promise).toHaveBeenCalled());
    const blank = Object.assign(new Error('placeholder'), { message: '' });
    expect(toastOptions().error.render({ data: blank })).toBe(
      'Failed to delete vocabulary',
    );
    expect(toastOptions().error.render({ data: undefined })).toBe(
      'Failed to delete vocabulary',
    );
  });
});
