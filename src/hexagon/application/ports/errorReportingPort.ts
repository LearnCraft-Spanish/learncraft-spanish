/** Where a reported problem came from, so it can be found and grouped. */
export interface ErrorReportContext {
  /** The feature the problem belongs to, e.g. `quizSession`. */
  feature: string;
  /** Details to attach to the report. Never put passwords or tokens here. */
  extra?: Record<string, unknown>;
}

/**
 * Reporting problems to the team's error tracker. Reporting never throws and
 * never shows anything to the user.
 */
export interface ErrorReportingPort {
  /** Something failed unexpectedly. */
  reportError: (error: unknown, context: ErrorReportContext) => void;
  /** Something is off but handled. Reported at warning level. */
  reportWarning: (message: string, context: ErrorReportContext) => void;
}
