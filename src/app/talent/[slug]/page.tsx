'use client';

import { Suspense, use } from 'react';
import Header from '@/components/header/Header';
import Talent from '@/components/talentPage/Talent';
import useTalentQuery from '@/lib/queries/talentQuery';

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { data, isLoading, isError } = useTalentQuery({
    talentId: slug,
  });

  const talentProps = {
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
      <Talent {...talentProps} />
    </>
  );
}
