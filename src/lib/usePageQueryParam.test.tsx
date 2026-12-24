// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import usePageQueryParam from '@/lib/usePageQueryParam';

const fetchMock = vi.fn();
const onUrlUpdate = vi.fn();

function render(search: string) {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <NuqsTestingAdapter
      searchParams={search}
      onUrlUpdate={onUrlUpdate}
      hasMemory>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </NuqsTestingAdapter>
  );
  return renderHook(() => usePageQueryParam(), { wrapper });
}

const lastRequest = () =>
  new URL(fetchMock.mock.lastCall?.[0], 'http://localhost').searchParams;

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => Response.json({ results: [] }));
  onUrlUpdate.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

// Without Vitest globals, Testing Library does not unmount by itself, and a
// hook left over from an earlier test keeps fetching.
afterEach(cleanup);

describe('usePageQueryParam', () => {
  it('uses defaults when the URL is empty', () => {
    const { headerProps } = render('').result.current;

    expect(headerProps.page).toBe('1');
    expect(headerProps.sort).toEqual({ order: 'Desc', by: 'Popularity' });
    expect(headerProps.countryAndCertification).toEqual({
      country: 'Country',
      rating: 'Rating',
    });
  });

  it('reads links saved with the old URL format', async () => {
    const { headerProps } = render(
      '?page=3&sort=order-Asc_by-Vote+Count&countryAndRating=country-US_rating-PG-13',
    ).result.current;

    expect(headerProps.sort).toEqual({ order: 'Asc', by: 'Vote Count' });
    expect(headerProps.countryAndCertification).toEqual({
      country: 'US',
      rating: 'PG-13',
    });
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(lastRequest().get('page')).toBe('3');
    expect(lastRequest().get('certification')).toBe('PG-13');
  });

  it('writes the same format, adds history and fetches the new page', async () => {
    const { result } = render('');

    await act(async () => {
      await result.current.headerProps.setSort({
        order: 'Asc',
        by: 'Revenue',
      });
    });

    const update = onUrlUpdate.mock.lastCall?.[0];
    expect(update.searchParams.get('sort')).toBe('order-Asc_by-Revenue');
    expect(update.options.history).toBe('push');
    await waitFor(() =>
      expect(lastRequest().get('sortBy')).toBe('Revenue.Asc'),
    );

    await act(async () => {
      await result.current.headerProps.setPage('2');
    });

    await waitFor(() => expect(lastRequest().get('page')).toBe('2'));
  });
});
