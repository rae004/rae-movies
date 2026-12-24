'use client';

import { Suspense, use } from 'react';
import Header from '@/components/header/Header';
import Movie from '@/components/moviePage/Movie';
import useMovieQuery from '@/lib/queries/movieQuery';

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { data, isLoading, isError } = useMovieQuery({ movieId: slug });
  const moviesProps = {
    data,
    isLoading,
    isError,
    slug,
  };

  return (
    <>
      <Suspense>
        <Header />
      </Suspense>
      <Movie {...moviesProps} />
    </>
  );
}
