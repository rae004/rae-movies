import path from 'node:path';

export async function GET(request: Request) {
  const options = {
    method: 'GET',
    headers: {
      accept: 'application/json',
      Authorization: `Bearer ${process.env.TMDB_TOKEN}`,
    },
  };

  if (!process.env.TMDB_BASE_URL) {
    console.error('TMDB_BASE_URL env var is not set...');
    return Response.error();
  }

  const clientUrl = new URL(request.url);

  let tmdbPopularMoviesUrl = path.join(process.env.TMDB_BASE_URL, 'movie');

  try {
    const movieId = clientUrl.searchParams.get('movieId');
    // Digits only: the ID becomes part of the URL path, so anything else (such
    // as "../") could reach other TMDB endpoints with our token.
    if (movieId && /^\d+$/.test(movieId)) {
      tmdbPopularMoviesUrl = `${path.join(tmdbPopularMoviesUrl, movieId)}?append_to_response=credits`;
    } else {
      console.error('Missing or invalid movieId...');
      return Response.error();
    }

    const results = await fetch(tmdbPopularMoviesUrl, options);
    const data = await results.json();

    return Response.json(data);
  } catch (error) {
    console.error('Error fetching movie:', error);
    return Response.error();
  }
}
