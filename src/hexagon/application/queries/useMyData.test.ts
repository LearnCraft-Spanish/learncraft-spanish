import type { AppUserPort } from '@application/ports/appUserPort';
import { useAppUserAdapter } from '@application/adapters/appUserAdapter';
import { useMyData } from '@application/queries/useMyData';
import { roleHasChangedResponseSchema } from '@learncraft-spanish/shared';
import { renderHook, waitFor } from '@testing-library/react';
import { createMockAppUser } from '@testing/factories/appUserFactories';
import { TestQueryClientProvider } from '@testing/providers/TestQueryClientProvider';
import { overrideAuthAndAppUser } from '@testing/utils/overrideAuthAndAppUser';
import {
  resetTestQueryClient,
  testQueryClient,
} from '@testing/utils/testQueryClient';
import { getAuthUserFromEmail } from 'mocks/data/serverlike/userTable';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@application/adapters/appUserAdapter', () => ({
  useAppUserAdapter: vi.fn(),
}));

const mockGetMyData = vi.fn<AppUserPort['getMyData']>();

function renderUseMyData() {
  return renderHook(() => useMyData(), {
    wrapper: TestQueryClientProvider,
  });
}

describe('useMyData', () => {
  beforeEach(() => {
    resetTestQueryClient();
    mockGetMyData.mockReset();
    vi.mocked(useAppUserAdapter).mockReturnValue({
      getMyData: mockGetMyData,
      getAppUserByEmail: vi.fn(),
      getAllAppStudents: vi.fn(),
    });
  });

  it("returns the logged-in user's data", async () => {
    overrideAuthAndAppUser({
      authUser: getAuthUserFromEmail('student-lcsp@fake.not')!,
      isAuthenticated: true,
      isStudent: true,
      isCoach: false,
      isAdmin: false,
      isLimited: false,
    });
    const appUser = createMockAppUser({
      emailAddress: 'student-lcsp@fake.not',
    });
    mockGetMyData.mockResolvedValue(appUser);

    const { result } = renderUseMyData();

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.myData).toEqual(appUser);
    expect(result.current.error).toBe(null);
  });

  it('uses a myData query key that does not collide with useActiveStudent', async () => {
    overrideAuthAndAppUser({
      authUser: getAuthUserFromEmail('student-lcsp@fake.not')!,
      isAuthenticated: true,
      isStudent: true,
      isCoach: false,
      isAdmin: false,
      isLimited: false,
    });
    mockGetMyData.mockResolvedValue(
      createMockAppUser({
        emailAddress: 'student-lcsp@fake.not',
      }),
    );

    const { result } = renderUseMyData();

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    const keys = testQueryClient
      .getQueryCache()
      .getAll()
      .map((query) => query.queryKey);
    expect(keys).toContainEqual(['myData', 'student-lcsp@fake.not']);
    expect(keys.some((key) => key[0] === 'appUser')).toBe(false);
  });

  it('returns null myData and does not fetch when no user is logged in', () => {
    overrideAuthAndAppUser({
      authUser: undefined,
      isAuthenticated: false,
    });

    const { result } = renderUseMyData();

    expect(result.current.myData).toBe(null);
    expect(mockGetMyData).not.toHaveBeenCalled();
  });

  it('returns null myData when the API reports ROLE_HAS_CHANGED', async () => {
    overrideAuthAndAppUser({
      authUser: getAuthUserFromEmail('student-lcsp@fake.not')!,
      isAuthenticated: true,
      isStudent: true,
      isCoach: false,
      isAdmin: false,
      isLimited: false,
    });
    mockGetMyData.mockResolvedValue(roleHasChangedResponseSchema.value);

    const { result } = renderUseMyData();

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.myData).toBe(null);
  });
});
