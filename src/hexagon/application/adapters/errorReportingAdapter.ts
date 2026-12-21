import type { ErrorReportingPort } from '@application/ports/errorReportingPort';
import { createErrorReportingInfrastructure } from '@infrastructure/errorReportingInfrastructure';

export function useErrorReportingAdapter(): ErrorReportingPort {
  return createErrorReportingInfrastructure();
}
