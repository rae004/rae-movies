'use client';

import { Suspense } from 'react';
import Header from '@/components/header/Header';
import Movies from '@/components/moviesPage/Movies';
import usePageQueryParam from '@/lib/usePageQueryParam';

function HomeContent() {
  const { headerProps, moviesProps } = usePageQueryParam();

  return (
    <>
      <Header {...headerProps} />
      <Movies {...moviesProps} />
    </>
  );
}

// The page reads the query string, which needs a Suspense boundary.
export default function Home() {
  return (
    <Suspense>
      <HomeContent />
    </Suspense>
  );
}
