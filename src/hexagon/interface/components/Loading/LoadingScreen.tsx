import type { JSX } from 'react';
import { PageShell } from '@interface/components/general/PageShell/PageShell';
import Loading from '@interface/components/Loading/Loading';

interface LoadingScreenProps {
  message: string;
}

/**
 * Full-screen loader. Wraps the spinner in `PageShell` so the
 * `--lcs-color-page` surface covers the parchment.
 */
export function LoadingScreen({ message }: LoadingScreenProps): JSX.Element {
  return (
    <PageShell>
      <Loading message={message} />
    </PageShell>
  );
}
