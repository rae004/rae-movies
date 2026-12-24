// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useMoviesQuery } from '@/lib/queries/moviesQuery';
import type { MoviesQueryProps } from '@/lib/types';

const fetchMock = vi.fn();

const defaults: MoviesQueryProps = {
  searchString: '',
  pageNumber: '1',
  isNsfw: 'false',
  includeVideo: 'false',
  sortBy: 'Popularity',
  sortOrder: 'Desc',
  country: '',
  rating: '',
  searchParams: new URLSearchParams(),
};

async function requestedParams(props: Partial<MoviesQueryProps>) {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  renderHook(() => useMoviesQuery({ ...defaults, ...props }), { wrapper });
  await waitFor(() => expect(fetchMock).toHaveBeenCalled());

  const url = new URL(fetchMock.mock.calls[0][0], 'http://localhost');
  expect(url.pathname).toBe('/api/tmdb/moviesNew');
  return url.searchParams;
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(Response.json({ results: [] }));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(cleanup);

describe('useMoviesQuery', () => {
  it('sends the default sort and adult filter', async () => {
    const params = await requestedParams({});

    expect(params.get('sortBy')).toBe('Popularity.Desc');
    expect(params.get('isNsfw')).toBe('false');
    expect(params.has('certification')).toBe(false);
  });

  it('keeps the page URL parameters', async () => {
    const params = await requestedParams({
      searchParams: new URLSearchParams('query=dune&page=3'),
    });

    expect(params.get('query')).toBe('dune');
    expect(params.get('page')).toBe('3');
  });

  it('adds the country and rating filter', async () => {
    const params = await requestedParams({ country: 'US', rating: 'PG-13' });

    expect(params.get('certification_country')).toBe('US');
    expect(params.get('certification')).toBe('PG-13');
  });
});
