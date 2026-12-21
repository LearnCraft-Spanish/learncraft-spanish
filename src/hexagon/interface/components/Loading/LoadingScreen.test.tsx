import { LoadingScreen } from '@interface/components/Loading/LoadingScreen';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

describe('component LoadingScreen', () => {
  afterEach(() => {
    cleanup();
  });

  it('wraps the v2 spinner in a page shell', () => {
    render(<LoadingScreen message="Loading..." />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.getByText('Loading...').closest('.column')).not.toBeNull();
  });
});
