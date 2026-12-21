import type {
  ErrorReportContext,
  ErrorReportingPort,
} from '@application/ports/errorReportingPort';
import * as Sentry from '@sentry/react';

export function createErrorReportingInfrastructure(): ErrorReportingPort {
  return {
    reportError: (error: unknown, { feature, extra }: ErrorReportContext) => {
      Sentry.captureException(error, { tags: { feature }, extra });
    },
    reportWarning: (
      message: string,
      { feature, extra }: ErrorReportContext,
    ) => {
      Sentry.captureMessage(message, {
        level: 'warning',
        tags: { feature },
        extra,
      });
    },
  };
}
