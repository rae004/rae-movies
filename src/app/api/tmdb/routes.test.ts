import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET as getCertifications } from './countryAndCertifications/route';
import { GET as getMovie } from './movie/route';
import { GET as getMovies } from './moviesNew/route';
import { GET as getTalent } from './talent/route';

const TMDB = 'https://api.themoviedb.org/3';
const fetchMock = vi.fn();

// The routes build URLs with path.join, which turns "https://" into "https:/".
// fetch normalises that, so compare the normalised form.
const fetchedUrl = () => new URL(fetchMock.mock.calls[0][0]).href;
const request = (query: string) => new Request(`http://localhost/api?${query}`);

beforeEach(() => {
  vi.stubEnv('TMDB_BASE_URL', TMDB);
  vi.stubEnv('TMDB_TOKEN', 'test-token');
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(Response.json({ ok: true }));
  vi.stubGlobal('fetch', fetchMock);
});

describe('movie route', () => {
  it('asks TMDB for the movie with its credits', async () => {
    const response = await getMovie(request('movieId=603'));

    expect(await response.json()).toEqual({ ok: true });
    expect(fetchedUrl()).toBe(`${TMDB}/movie/603?append_to_response=credits`);
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe(
      'Bearer test-token',
    );
  });

  it('fails without calling TMDB when movieId is missing', async () => {
    const response = await getMovie(request(''));

    expect(response.type).toBe('error');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('talent route', () => {
  it('asks TMDB for the person', async () => {
    await getTalent(request('talentId=6384'));

    expect(fetchedUrl()).toBe(`${TMDB}/person/6384`);
  });

  it('fails without calling TMDB when talentId is missing', async () => {
    const response = await getTalent(request(''));

    expect(response.type).toBe('error');
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe.each([
  ['movie', getMovie, 'movieId'],
  ['talent', getTalent, 'talentId'],
])('%s route ID validation', (_name, get, param) => {
  it.each(['../account', '603/../../account', '603?language=fr', 'abc'])(
    'rejects %s without calling TMDB',
    async (id) => {
      const response = await get(request(`${param}=${encodeURIComponent(id)}`));

      expect(response.type).toBe('error');
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );
});

describe('movies route', () => {
  it('discovers movies and translates sortBy and isNsfw', async () => {
    await getMovies(request('page=2&sortBy=Vote Average.Desc&isNsfw=false'));

    const url = new URL(fetchedUrl());
    expect(url.pathname).toBe('/3/discover/movie');
    expect(url.searchParams.get('page')).toBe('2');
    expect(url.searchParams.get('sort_by')).toBe('vote_average.desc');
    expect(url.searchParams.get('include_adult')).toBe('false');
  });

  it('searches when there is a query', async () => {
    await getMovies(request('query=dune'));

    const url = new URL(fetchedUrl());
    expect(url.pathname).toBe('/3/search/movie');
    expect(url.searchParams.get('query')).toBe('dune');
  });
});

describe('certifications route', () => {
  it('asks TMDB for the certification list', async () => {
    await getCertifications();

    expect(fetchedUrl()).toBe(`${TMDB}/certification/movie/list`);
  });
});
