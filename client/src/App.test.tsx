import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows the API as ok when the health check succeeds', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(Response.json({ status: 'ok' })),
    );

    render(<App />);

    expect(
      screen.getByRole('heading', { name: 'Best Biang Bang' }),
    ).toBeInTheDocument();
    expect(await screen.findByText('API status: ok')).toBeInTheDocument();
  });

  it('shows the API as unreachable when the health check fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));

    render(<App />);

    expect(
      await screen.findByText('API status: unreachable'),
    ).toBeInTheDocument();
  });
});
