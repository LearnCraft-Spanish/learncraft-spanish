import type { AxiosResponse } from 'axios';
import { overrideMockAuthAdapter } from '@application/adapters/authAdapter.mock';
import { BlackFridayStudentsReport } from '@interface/components/BlackFridayStudents';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { createMockBlackFridayStudent } from '@testing/factories/adminReportsFactory';
import { TestQueryClientProvider } from '@testing/providers/TestQueryClientProvider';
import { AxiosError } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Only the network is faked here. The real adapter, infrastructure, error
 * helper, queries, use case and components run, so the body the API really
 * sends reaches the row.
 */
const { httpGet, httpPut } = vi.hoisted(() => ({
  httpGet: vi.fn(),
  httpPut: vi.fn(),
}));

vi.mock('axios', async (importOriginal) => {
  const actual = await importOriginal<{ default: object }>();
  const instance = { get: httpGet, put: httpPut };
  return {
    ...actual,
    default: { ...actual.default, create: () => instance },
  };
});

vi.mock('@application/adapters/AdminReports/adminReportsAdapter', async () => {
  const { createAdminReportsInfrastructure } =
    await import('@infrastructure/AdminReports/adminReportsInfrastructure');
  const { mockAuthAdapter } =
    await import('@application/adapters/authAdapter.mock');
  return {
    useAdminReportsAdapter: () =>
      createAdminReportsInfrastructure('http://api.test', mockAuthAdapter),
  };
});

const ana = createMockBlackFridayStudent({
  studentId: 1,
  fullName: 'Ana Not Started',
  email: 'ana@example.test',
  conversationGroupStarted: false,
  conversationGroupStartDate: null,
});

/** A failed request as axios raises it, with the body lcs-api sends */
function failedRequest(status: number, data: unknown): AxiosError {
  return new AxiosError(
    `Request failed with status code ${status}`,
    AxiosError.ERR_BAD_REQUEST,
    undefined,
    undefined,
    { status, data, statusText: '', headers: {}, config: {} } as AxiosResponse,
  );
}

async function failSavingAna(error: AxiosError): Promise<HTMLElement> {
  httpGet.mockResolvedValue({ data: [ana] });
  httpPut.mockRejectedValue(error);
  render(<BlackFridayStudentsReport />, { wrapper: TestQueryClientProvider });
  fireEvent.click(
    screen.getByRole('heading', { name: 'Black Friday Students' }),
  );
  await screen.findByText('Ana Not Started');
  fireEvent.click(
    screen.getByRole('checkbox', {
      name: 'Started Conversation Groups: Ana Not Started',
    }),
  );
  const row = screen.getByText('Ana Not Started').closest('tr');
  if (!row) throw new Error('No row for Ana');
  fireEvent.click(within(row).getByRole('button', { name: 'Save' }));
  return within(row).findByRole('alert');
}

describe('black Friday students save failure, from the API response to the row', () => {
  beforeEach(() => {
    overrideMockAuthAdapter({ isAdmin: true });
  });

  it("shows the message from the API's { error: { message, code } } body", async () => {
    const alert = await failSavingAna(
      failedRequest(404, {
        error: {
          message: 'Black Friday student 1 not found',
          code: 'NOT_FOUND',
        },
      }),
    );

    expect(alert).toHaveTextContent(
      'Could not save Ana Not Started: Black Friday student 1 not found',
    );
    expect(alert).not.toHaveTextContent('Request failed');
    expect(httpPut).toHaveBeenCalledOnce();
  });

  it('shows the message from the { error: string } body of a response validation failure', async () => {
    const alert = await failSavingAna(
      failedRequest(500, { error: 'Server response validation failed' }),
    );

    expect(alert).toHaveTextContent(
      'Could not save Ana Not Started: Server response validation failed',
    );
  });

  it('shows the request error when the response has no body', async () => {
    const alert = await failSavingAna(failedRequest(502, undefined));

    expect(alert).toHaveTextContent(
      'Could not save Ana Not Started: Request failed with status code 502',
    );
  });
});
