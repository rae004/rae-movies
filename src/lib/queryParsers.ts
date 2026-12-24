import { createParser } from 'nuqs';

// Objects are written as `key-value_key-value`, the format use-query-params
// used, so links saved before the move to nuqs keep working.
function parseAsObject<K extends string>(keys: readonly K[]) {
  return createParser<Record<K, string>>({
    parse(query) {
      const entries = new Map(
        query.split('_').map((entry) => {
          // Split on the first hyphen only: values such as PG-13 contain one.
          const separator = entry.indexOf('-');
          return [entry.slice(0, separator), entry.slice(separator + 1)];
        }),
      );
      if (!keys.every((key) => entries.has(key))) return null;
      return Object.fromEntries(
        keys.map((key) => [key, entries.get(key)]),
      ) as Record<K, string>;
    },
    serialize: (value) => keys.map((key) => `${key}-${value[key]}`).join('_'),
    eq: (a, b) => keys.every((key) => a[key] === b[key]),
  });
}

export const parseAsSort = parseAsObject(['order', 'by']);
export const parseAsCountryAndRating = parseAsObject(['country', 'rating']);
