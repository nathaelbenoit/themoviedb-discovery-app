import { parse } from 'csv-parse/sync';
import type { DatabaseSync } from 'node:sqlite';
import { upsertMovies, replaceMovieAssociations } from './movie-repository.ts';
import { upsertCountries } from './country-repository.ts';
import type { StoredMovieInput } from '../types/MoviesTypes.ts';
import type { Country } from '../types/CountriesTypes.ts';

const EXPECTED_HEADERS = [
  'id',
  'title',
  'original_title',
  'original_language',
  'overview',
  'release_date',
  'popularity',
  'vote_average',
  'vote_count',
  'poster_path',
  'backdrop_path',
  'runtime',
  'budget',
  'revenue',
  'genres',
  'production_countries',
] as const;

type CsvMovie = Record<(typeof EXPECTED_HEADERS)[number], string>;

/**
 * Associations film-genres et film-pays déclarées dans une ligne du CSV.
 * Les genres sont référencés par identifiant, les pays par code ISO et nom.
 */
export type MovieCsvAssociations = {
  movieId: number;
  genreIds: number[];
  countries: Country[];
};

function parseOptionalNumber(
  value: string,
  field: string,
  rowNumber: number,
): number | null {
  if (value.trim() === '') return null;

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid movies CSV: ${field} on data row ${rowNumber}`);
  }

  return parsed;
}

function parseMovie(record: CsvMovie, index: number, collectedAt: string) {
  const rowNumber = index + 2;
  const id = Number(record.id);

  if (!/^\+?\d+$/.test(record.id) || !Number.isSafeInteger(id) || id <= 0) {
    throw new Error(`Invalid movies CSV: id on data row ${rowNumber}`);
  }

  for (const field of [
    'title',
    'original_title',
    'original_language',
  ] as const) {
    if (record[field].trim() === '') {
      throw new Error(`Invalid movies CSV: ${field} on data row ${rowNumber}`);
    }
  }

  const runtime = parseOptionalNumber(record.runtime, 'runtime', rowNumber);
  const budget = parseOptionalNumber(record.budget, 'budget', rowNumber);
  const revenue = parseOptionalNumber(record.revenue, 'revenue', rowNumber);

  if (
    (runtime !== null && (!Number.isInteger(runtime) || runtime <= 0)) ||
    (budget !== null && (!Number.isInteger(budget) || budget <= 0)) ||
    (revenue !== null && (!Number.isInteger(revenue) || revenue <= 0))
  ) {
    throw new Error(
      `Invalid movies CSV: financial or runtime value on data row ${rowNumber}`,
    );
  }

  return {
    id,
    title: record.title,
    original_title: record.original_title,
    original_language: record.original_language,
    overview: record.overview,
    release_date: record.release_date || null,
    popularity: parseOptionalNumber(record.popularity, 'popularity', rowNumber),
    vote_average: parseOptionalNumber(
      record.vote_average,
      'vote_average',
      rowNumber,
    ),
    vote_count: parseOptionalNumber(record.vote_count, 'vote_count', rowNumber),
    poster_path: record.poster_path || null,
    backdrop_path: record.backdrop_path || null,
    runtime_minutes: runtime,
    budget,
    revenue,
    collected_at: collectedAt,
  } satisfies StoredMovieInput;
}

export function parseMoviesCsv(
  contents: string,
  collectedAt: string,
): StoredMovieInput[] {
  try {
    return parseRecords(contents).map((record, index) =>
      parseMovie(record, index, collectedAt),
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith('Invalid movies CSV:')
    ) {
      throw error;
    }
    throw new Error(`Invalid movies CSV: ${String(error)}`, { cause: error });
  }
}

function parseRecords(contents: string): CsvMovie[] {
  return parse(contents, {
    bom: true,
    columns: (headers: string[]) => {
      const normalizedHeaders = headers.map((header) =>
        header.trim().toLowerCase(),
      );
      if (
        normalizedHeaders.length !== EXPECTED_HEADERS.length ||
        normalizedHeaders.some(
          (header, index) => header !== EXPECTED_HEADERS[index],
        )
      ) {
        throw new Error(
          `expected exactly these headers: ${EXPECTED_HEADERS.join(', ')}`,
        );
      }
      return normalizedHeaders;
    },
    skip_empty_lines: true,
  }) as CsvMovie[];
}

/**
 * Extrait les identifiants de genres d'une cellule JSON du CSV.
 * Format attendu : "[28,12,878]".
 */
function parseGenreIds(value: string, rowNumber: number): number[] {
  if (value.trim() === '') return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error(`Invalid movies CSV: genres on data row ${rowNumber}`);
  }
  if (
    !Array.isArray(parsed) ||
    parsed.some(
      (id) => typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0,
    )
  ) {
    throw new Error(`Invalid movies CSV: genres on data row ${rowNumber}`);
  }
  return parsed;
}

/**
 * Extrait les pays de production d'une cellule JSON du CSV.
 * Format attendu : "[{"iso_3166_1":"US","name":"United States of America"}]".
 */
function parseProductionCountries(value: string, rowNumber: number): Country[] {
  if (value.trim() === '') return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error(
      `Invalid movies CSV: production_countries on data row ${rowNumber}`,
    );
  }
  if (
    !Array.isArray(parsed) ||
    parsed.some(
      (country) =>
        country == null ||
        typeof country !== 'object' ||
        typeof (country as { iso_3166_1?: unknown }).iso_3166_1 !== 'string' ||
        typeof (country as { name?: unknown }).name !== 'string',
    )
  ) {
    throw new Error(
      `Invalid movies CSV: production_countries on data row ${rowNumber}`,
    );
  }
  return parsed.map((country) => {
    const { iso_3166_1, name } = country as {
      iso_3166_1: string;
      name: string;
    };
    return { code: iso_3166_1, name };
  });
}

/**
 * Parse les associations film-genres et film-pays du CSV.
 * Les genres doivent déjà exister dans la base (commande add-genres) pour
 * satisfaire la contrainte de clé étrangère.
 */
export function parseMovieAssociationsCsv(
  contents: string,
): MovieCsvAssociations[] {
  try {
    return parseRecords(contents).map((record, index) => ({
      movieId: Number(record.id),
      genreIds: parseGenreIds(record.genres, index + 2),
      countries: parseProductionCountries(
        record.production_countries,
        index + 2,
      ),
    }));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith('Invalid movies CSV:')
    ) {
      throw error;
    }
    throw new Error(`Invalid movies CSV: ${String(error)}`, { cause: error });
  }
}

export function importMoviesCsv(
  database: DatabaseSync,
  contents: string,
  collectedAt = new Date().toISOString(),
): number {
  const movies = parseMoviesCsv(contents, collectedAt);
  const associations = parseMovieAssociationsCsv(contents);

  upsertMovies(database, movies);

  const countries = new Map<string, Country>();
  for (const association of associations) {
    for (const country of association.countries) {
      countries.set(country.code, country);
    }
  }
  upsertCountries(database, countries.values());

  for (const association of associations) {
    replaceMovieAssociations(
      database,
      association.movieId,
      association.genreIds,
      association.countries.map((country) => country.code),
    );
  }

  return movies.length;
}
