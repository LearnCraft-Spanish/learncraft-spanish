import type { ErrorReportingPort } from '@application/ports/errorReportingPort';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';
import { vi } from 'vitest';

const defaultMockAdapter: ErrorReportingPort = {
  reportError: vi.fn<ErrorReportingPort['reportError']>(),
  reportWarning: vi.fn<ErrorReportingPort['reportWarning']>(),
};

export const {
  mock: mockErrorReportingAdapter,
  override: overrideMockErrorReportingAdapter,
  reset: resetMockErrorReportingAdapter,
} = createOverrideableMock<ErrorReportingPort>(defaultMockAdapter);

export default mockErrorReportingAdapter;
