import { parseAsString, useQueryStates } from 'nuqs';
import { defaultCountryAndCertificationProps } from '@/components/header/common/filters/countryAndRatings/CountryAndCertificationFilter';
import { useMoviesQuery } from '@/lib/queries/moviesQuery';
import { parseAsCountryAndRating, parseAsSort } from '@/lib/queryParsers';
import type { CountryAndRating, Sort } from '@/lib/types';

const defaultSortOrderParams = {
  order: 'Desc',
  by: 'Popularity',
};

const pageQueryParsers = {
  page: parseAsString.withDefault('1'),
  query: parseAsString.withDefault(''),
  isNsfw: parseAsString.withDefault('false'),
  include_video: parseAsString.withDefault('false'),
  sort: parseAsSort.withDefault(defaultSortOrderParams),
  countryAndRating: parseAsCountryAndRating.withDefault(
    defaultCountryAndCertificationProps,
  ),
};

export default function usePageQueryParam() {
  const [params, setParams] = useQueryStates(pageQueryParsers, {
    history: 'push',
  });
  const {
    page,
    query: searchString,
    isNsfw,
    include_video: includeVideo,
    sort,
    countryAndRating: countryAndCertification,
  } = params;

  const setPage = (page: string) => setParams({ page });
  const setIsNsfw = (isNsfw: string) => setParams({ isNsfw });
  const setIncludeVideo = (include_video: string) =>
    setParams({ include_video });
  const setSort = (sort: Sort) => setParams({ sort });
  const resetSortOrderFilter = () => setSort(defaultSortOrderParams);
  const setCountryAndCertification = (countryAndRating: CountryAndRating) =>
    setParams({ countryAndRating });

  // Built from the same state as the query key. The URL itself is updated a
  // moment later, so reading it here could cache one page under another's key.
  const searchParams = new URLSearchParams({ page });
  if (searchString) searchParams.set('query', searchString);
  if (includeVideo === 'true') searchParams.set('include_video', includeVideo);

  const { data, isLoading, isError } = useMoviesQuery({
    searchString,
    pageNumber: page,
    isNsfw,
    includeVideo,
    sortBy: sort.by,
    sortOrder: sort.order,
    country: countryAndCertification.country,
    rating: countryAndCertification.rating,
    searchParams,
  });
  const totalPages: number = data?.total_pages || 500;
  const moviesProps = {
    data,
    isLoading,
    isError,
    setPage,
    page,
    totalPages,
  };
  const headerProps = {
    setPage,
    page,
    searchString,
    totalPages,
    isNsfw,
    setIsNsfw,
    includeVideo,
    setIncludeVideo,
    sortBy: sort.by,
    sortOrder: sort.order,
    resetSortOrderFilter,
    sort,
    setSort,
    countryAndCertification,
    setCountryAndCertification,
  };

  return {
    headerProps,
    moviesProps,
  };
}
