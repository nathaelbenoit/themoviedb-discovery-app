import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { initializeSchema } from './schema';
import { getDashboardMetrics } from './dashboard-repository';
import { upsertMovies, replaceMovieAssociations } from './movie-repository';
import type { StoredMovieInput } from '../types/MoviesTypes';

const createDatabase = (): DatabaseSync => {
  const database = new DatabaseSync(':memory:');
  initializeSchema(database);
  return database;
};

const createMovie = (
  overrides: Partial<StoredMovieInput> = {},
  id: number = 1,
): StoredMovieInput => ({
  id,
  title: `Movie ${id}`,
  original_title: `Movie ${id}`,
  original_language: 'en',
  overview: `A test movie ${id}.`,
  release_date: '2023-01-15',
  popularity: 100.0,
  vote_average: 7.5,
  vote_count: 1000,
  poster_path: `/poster${id}.jpg`,
  backdrop_path: `/backdrop${id}.jpg`,
  runtime_minutes: 120,
  budget: 1000000,
  revenue: 2000000,
  collected_at: '2026-11-16T00:00:00.000Z',
  ...overrides,
});

const insertGenre = (database: DatabaseSync, id: number, name: string) => {
  database
    .prepare(
      'INSERT INTO genres (id, name) VALUES (?, ?) ON CONFLICT(id) DO NOTHING',
    )
    .run(id, name);
};

const insertCountry = (database: DatabaseSync, code: string, name: string) => {
  database
    .prepare(
      'INSERT INTO countries (code, name) VALUES (?, ?) ON CONFLICT(code) DO NOTHING',
    )
    .run(code, name);
};

const associateMovieWithGenres = (
  database: DatabaseSync,
  movieId: number,
  genreIds: number[],
) => {
  replaceMovieAssociations(database, movieId, genreIds, []);
};

const associateMovieWithCountries = (
  database: DatabaseSync,
  movieId: number,
  countryCodes: string[],
) => {
  replaceMovieAssociations(database, movieId, [], countryCodes);
};

const insertMoviesWithAssociations = (
  database: DatabaseSync,
  movieData: Array<{
    movie: StoredMovieInput;
    genres?: number[];
    countries?: string[];
  }>,
) => {
  const movies = movieData.map((m) => m.movie);
  upsertMovies(database, movies);
  movieData.forEach((m) => {
    if (m.genres) {
      associateMovieWithGenres(database, m.movie.id, m.genres);
    }
    if (m.countries) {
      associateMovieWithCountries(database, m.movie.id, m.countries);
    }
  });
};

describe('dashboard repository', () => {
  let database: DatabaseSync;

  beforeEach(() => {
    database = createDatabase();
  });

  afterEach(() => {
    database.close();
  });

  it('returns null metrics for empty database', () => {
    const metrics = getDashboardMetrics(database);
    expect(metrics.mostProfitableMovie).toBeNull();
    expect(metrics.leastProfitableMovie).toBeNull();
    expect(metrics.dominantGenre).toBeNull();
    expect(metrics.topRatedGenre).toBeNull();
    expect(metrics.topWeightedGenre).toBeNull();
    expect(metrics.genreCount).toBe(0); // COUNT(*) returns 0, not null
    expect(metrics.movieCount).toBeNull();
    expect(metrics.averageRating).toBeNull();
    expect(metrics.averageDuration).toBeNull();
    expect(metrics.topProductionCountry).toBeNull();
    expect(metrics.popularMovie).toBeNull();
    expect(metrics.topRatedMovie).toBeNull();
  });

  it('calculates most profitable movie correctly', () => {
    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, budget: 1000, revenue: 2000 }) },
      { movie: createMovie({ id: 2, budget: 500, revenue: 1500 }) }, // ROI = 200%
      { movie: createMovie({ id: 3, budget: 1000, revenue: 5000 }) }, // ROI = 400%
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.mostProfitableMovie?.id).toBe(3);
    expect(metrics.mostProfitableMovie?.roi).toBe(400);
  });

  it('calculates least profitable movie correctly', () => {
    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, budget: 1000, revenue: 2000 }) }, // ROI = 100%
      { movie: createMovie({ id: 2, budget: 500, revenue: 100 }) }, // ROI = -80%
      { movie: createMovie({ id: 3, budget: 1000, revenue: 500 }) }, // ROI = -50%
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.leastProfitableMovie?.id).toBe(2);
    expect(metrics.leastProfitableMovie?.roi).toBe(-80);
  });

  it('excludes movies with null budget from ROI calculations', () => {
    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, budget: null, revenue: 2000 }) },
      { movie: createMovie({ id: 2, budget: null, revenue: 2000 }) },
      { movie: createMovie({ id: 3, budget: 1000, revenue: 2000 }) },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.mostProfitableMovie?.id).toBe(3);
    expect(metrics.mostProfitableMovie?.roi).toBe(100);
    expect(metrics.leastProfitableMovie?.id).toBe(3);
  });

  it('calculates dominant genre correctly', () => {
    insertGenre(database, 1, 'Action');
    insertGenre(database, 2, 'Drama');
    insertGenre(database, 3, 'Comedy');

    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1 }), genres: [1] }, // Action
      { movie: createMovie({ id: 2 }), genres: [1, 2] }, // Action, Drama
      { movie: createMovie({ id: 3 }), genres: [2, 3] }, // Drama, Comedy
    ]);
    // Drama: 2 films, Action: 2 films, Comedy: 1 film

    const metrics = getDashboardMetrics(database);
    expect(metrics.dominantGenre?.count).toBe(2);
    expect(['Action', 'Drama']).toContain(metrics.dominantGenre?.name);
  });

  it('calculates top rated genre correctly', () => {
    insertGenre(database, 1, 'Action');
    insertGenre(database, 2, 'Drama');

    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, vote_average: 8.5 }), genres: [1] },
      { movie: createMovie({ id: 2, vote_average: 9.0 }), genres: [2] },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.topRatedGenre?.name).toBe('Drama');
    expect(metrics.topRatedGenre?.averageRating).toBe(9.0);
  });

  it('returns null for top rated genre when no valid ratings', () => {
    insertGenre(database, 1, 'Action');

    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, vote_average: 0 }), genres: [1] },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.topRatedGenre).toBeNull();
  });

  it('calculates genre count correctly', () => {
    insertGenre(database, 1, 'Action');
    insertGenre(database, 2, 'Drama');
    insertGenre(database, 3, 'Comedy');

    const metrics = getDashboardMetrics(database);
    expect(metrics.genreCount).toBe(3);
  });

  it('calculates movie count correctly', () => {
    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1 }) },
      { movie: createMovie({ id: 2 }) },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.movieCount).toBe(2);
  });

  it('returns null movie count for empty database', () => {
    const metrics = getDashboardMetrics(database);
    expect(metrics.movieCount).toBeNull();
  });

  it('calculates average rating correctly', () => {
    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, vote_average: 7.0 }) },
      { movie: createMovie({ id: 2, vote_average: 9.0 }) },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.averageRating).toBe(8.0);
  });

  it('returns null average rating when no valid ratings', () => {
    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, vote_average: 0 }) },
      { movie: createMovie({ id: 2, vote_average: null }) },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.averageRating).toBeNull();
  });

  it('calculates average duration correctly', () => {
    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, runtime_minutes: 120 }) },
      { movie: createMovie({ id: 2, runtime_minutes: 180 }) },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.averageDuration).toBe(150);
  });

  it('returns null average duration when no valid durations', () => {
    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, runtime_minutes: null }) },
      { movie: createMovie({ id: 2, runtime_minutes: null }) },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.averageDuration).toBeNull();
  });

  it('calculates top production country correctly', () => {
    insertCountry(database, 'US', 'United States');
    insertCountry(database, 'FR', 'France');

    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1 }), countries: ['US'] },
      { movie: createMovie({ id: 2 }), countries: ['US'] },
      { movie: createMovie({ id: 3 }), countries: ['FR'] },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.topProductionCountry?.name).toBe('United States');
    expect(metrics.topProductionCountry?.count).toBe(2);
  });

  it('returns null top production country for empty database', () => {
    const metrics = getDashboardMetrics(database);
    expect(metrics.topProductionCountry).toBeNull();
  });

  it('finds popular movie correctly', () => {
    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, popularity: 100.0 }) },
      { movie: createMovie({ id: 2, popularity: 200.0 }) },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.popularMovie?.id).toBe(2);
    expect(metrics.popularMovie?.popularity).toBe(200.0);
  });

  it('finds top rated movie correctly', () => {
    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, vote_average: 7.5 }) },
      { movie: createMovie({ id: 2, vote_average: 9.0 }) },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.topRatedMovie?.id).toBe(2);
    expect(metrics.topRatedMovie?.vote_average).toBe(9.0);
  });

  it('excludes top rated movie with too few votes', () => {
    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, vote_average: 10, vote_count: 2 }) },
      { movie: createMovie({ id: 2, vote_average: 8.3, vote_count: 5000 }) },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.topRatedMovie?.id).toBe(2);
  });

  it('excludes top rated movie just below the vote count threshold', () => {
    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, vote_average: 10, vote_count: 499 }) },
      { movie: createMovie({ id: 2, vote_average: 8.3, vote_count: 5000 }) },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.topRatedMovie?.id).toBe(2);
  });

  it('includes top rated movie at the minimal vote count threshold', () => {
    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, vote_average: 10, vote_count: 500 }) },
      { movie: createMovie({ id: 2, vote_average: 8.3, vote_count: 5000 }) },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.topRatedMovie?.id).toBe(1);
  });

  it('returns null top rated movie when no valid ratings', () => {
    insertMoviesWithAssociations(database, [
      { movie: createMovie({ id: 1, vote_average: 0 }) },
      { movie: createMovie({ id: 2, vote_average: null }) },
    ]);

    const metrics = getDashboardMetrics(database);
    expect(metrics.topRatedMovie).toBeNull();
  });
});
