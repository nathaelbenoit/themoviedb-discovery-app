import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { getMovieById } from './movie-repository';
import {
  importMoviesCsv,
  parseMovieAssociationsCsv,
  parseMoviesCsv,
} from './movie-csv';
import { initializeSchema } from './schema';
import { upsertGenres } from './genre-repository';

const CSV_HEADER =
  'id,title,original_title,original_language,overview,release_date,popularity,vote_average,vote_count,poster_path,backdrop_path,runtime,budget,revenue,genres,production_countries';

const createCsvRow = (
  id: string,
  title: string,
  originalLanguage: string,
  overview: string,
  popularity: string,
  voteAverage: string,
  voteCount: string,
): string =>
  [
    id,
    title,
    title,
    originalLanguage,
    overview,
    '2020-01-02',
    popularity,
    voteAverage,
    voteCount,
    '',
    '',
    '',
    '',
    '',
    '[]',
    '[]',
  ].join(',');

const createDatabase = (): DatabaseSync => {
  const database = new DatabaseSync(':memory:');
  initializeSchema(database);
  return database;
};

describe('movie CSV importer', () => {
  it('parses movie CSV data and maps runtime to the database field', () => {
    // Arrange
    const csv = `${CSV_HEADER}\n1,"Movie, One",Movie One,en,Overview,,10.5,7.2,100,/poster,/backdrop,120,1000,2000,"[1]","[]"`;

    // Act
    const movies = parseMoviesCsv(csv, '2026-11-16T00:00:00.000Z');

    // Assert
    expect(movies).toEqual([
      {
        id: 1,
        title: 'Movie, One',
        original_title: 'Movie One',
        original_language: 'en',
        overview: 'Overview',
        release_date: null,
        popularity: 10.5,
        vote_average: 7.2,
        vote_count: 100,
        poster_path: '/poster',
        backdrop_path: '/backdrop',
        runtime_minutes: 120,
        budget: 1000,
        revenue: 2000,
        collected_at: '2026-11-16T00:00:00.000Z',
      },
    ]);
  });

  it('imports new movies and updates existing movies from CSV data', () => {
    // Arrange
    const database = createDatabase();
    const initialCsv = `${CSV_HEADER}\n${createCsvRow('1', 'Original', 'en', 'Overview', '10', '7', '100')}`;
    const updatedCsv = `${CSV_HEADER}\n${createCsvRow('1', 'Updated', 'en', 'New overview', '20', '8', '200')}\n${createCsvRow('2', 'New movie', 'fr', 'Overview', '5', '6', '50')}`;

    try {
      // Act
      expect(
        importMoviesCsv(database, initialCsv, '2026-11-16T00:00:00.000Z'),
      ).toBe(1);
      expect(
        importMoviesCsv(database, updatedCsv, '2026-11-17T00:00:00.000Z'),
      ).toBe(2);

      // Assert
      expect(getMovieById(database, 1)).toMatchObject({
        id: 1,
        title: 'Updated',
        overview: 'New overview',
        popularity: 20,
        collected_at: '2026-11-17T00:00:00.000Z',
      });
      expect(getMovieById(database, 2)).toMatchObject({
        id: 2,
        title: 'New movie',
      });
    } finally {
      database.close();
    }
  });

  it('rejects invalid headers and movie values', () => {
    // Arrange
    const invalidHeader = 'id,title\n1,Movie';
    const invalidMovie = `${CSV_HEADER}\n${createCsvRow('0', 'Movie', 'en', 'Overview', '', '', '')}`;

    // Act and assert
    expect(() =>
      parseMoviesCsv(invalidHeader, '2026-11-16T00:00:00.000Z'),
    ).toThrow('Invalid movies CSV');
    expect(() =>
      parseMoviesCsv(invalidMovie, '2026-11-16T00:00:00.000Z'),
    ).toThrow('id on data row 2');
  });

  it('rejects invalid numeric, required, and positive values', () => {
    // Arrange
    const invalidPopularity = `${CSV_HEADER}\n${createCsvRow('1', 'Movie', 'en', 'Overview', 'not-a-number', '7', '1')}`;
    const missingTitle = `${CSV_HEADER}\n${createCsvRow('1', '', 'en', 'Overview', '1', '7', '1')}`;
    const invalidRuntime = `${CSV_HEADER}\n${[
      '1',
      'Movie',
      'Movie',
      'en',
      'Overview',
      '2020-01-02',
      '1',
      '7',
      '1',
      '',
      '',
      '0',
      '100',
      '2000',
      '[]',
      '[]',
    ].join(',')}`;

    // Act and assert
    expect(() =>
      parseMoviesCsv(invalidPopularity, '2026-11-16T00:00:00.000Z'),
    ).toThrow('popularity on data row 2');
    expect(() =>
      parseMoviesCsv(missingTitle, '2026-11-16T00:00:00.000Z'),
    ).toThrow('title on data row 2');
    expect(() =>
      parseMoviesCsv(invalidRuntime, '2026-11-16T00:00:00.000Z'),
    ).toThrow('financial or runtime value on data row 2');
  });

  it('parses genre and country associations from CSV data', () => {
    // Arrange
    const csv = `${CSV_HEADER}\n1,Movie,Movie,en,Overview,2020-01-02,10.5,7.2,100,/poster,/backdrop,120,1000,2000,"[28,12]","[{""iso_3166_1"":""US"",""name"":""United States of America""}]"`;

    // Act
    const associations = parseMovieAssociationsCsv(csv);

    // Assert
    expect(associations).toEqual([
      {
        movieId: 1,
        genreIds: [28, 12],
        countries: [{ code: 'US', name: 'United States of America' }],
      },
    ]);
  });

  it('treats empty association cells as no association', () => {
    // Arrange
    const csv = `${CSV_HEADER}\n1,Movie,Movie,en,Overview,2020-01-02,10.5,7.2,100,/poster,/backdrop,120,1000,2000,,`;

    // Act
    const associations = parseMovieAssociationsCsv(csv);

    // Assert
    expect(associations).toEqual([{ movieId: 1, genreIds: [], countries: [] }]);
  });

  it('rejects invalid association JSON values', () => {
    // Arrange
    const invalidGenres = `${CSV_HEADER}\n1,Movie,Movie,en,Overview,2020-01-02,10.5,7.2,100,/poster,/backdrop,120,1000,2000,not-json,[]`;
    const invalidGenreIds = `${CSV_HEADER}\n1,Movie,Movie,en,Overview,2020-01-02,10.5,7.2,100,/poster,/backdrop,120,1000,2000,"[-1]","[]"`;
    const invalidCountries = `${CSV_HEADER}\n1,Movie,Movie,en,Overview,2020-01-02,10.5,7.2,100,/poster,/backdrop,120,1000,2000,"[]","not-json"`;
    const invalidCountryShape = `${CSV_HEADER}\n1,Movie,Movie,en,Overview,2020-01-02,10.5,7.2,100,/poster,/backdrop,120,1000,2000,"[]","[{""code"":""US""}]"`;
    const invalidHeader = 'id,title\n1,Movie';

    // Act and assert
    expect(() => parseMovieAssociationsCsv(invalidGenres)).toThrow(
      'Invalid movies CSV: genres on data row 2',
    );
    expect(() => parseMovieAssociationsCsv(invalidGenreIds)).toThrow(
      'genres on data row 2',
    );
    expect(() => parseMovieAssociationsCsv(invalidCountries)).toThrow(
      'production_countries on data row 2',
    );
    expect(() => parseMovieAssociationsCsv(invalidCountryShape)).toThrow(
      'production_countries on data row 2',
    );
    expect(() => parseMovieAssociationsCsv(invalidHeader)).toThrow(
      'Invalid movies CSV:',
    );
  });

  it('imports movie genre and country associations into the database', () => {
    // Arrange
    const database = createDatabase();
    const csv = `${CSV_HEADER}\n1,Movie,Movie,en,Overview,2020-01-02,10.5,7.2,100,/poster,/backdrop,120,1000,2000,"[28,12]","[{""iso_3166_1"":""US"",""name"":""United States of America""}]"`;

    try {
      // Act
      upsertGenres(database, [
        { id: 28, name: 'Action' },
        { id: 12, name: 'Adventure' },
      ]);
      expect(importMoviesCsv(database, csv, '2026-11-16T00:00:00.000Z')).toBe(
        1,
      );

      // Assert
      expect(
        database
          .prepare('SELECT genre_id FROM movie_genres ORDER BY genre_id')
          .all(),
      ).toEqual([{ genre_id: 12 }, { genre_id: 28 }]);
      expect(
        database.prepare('SELECT country_code FROM production_countries').all(),
      ).toEqual([{ country_code: 'US' }]);
      expect(
        database.prepare('SELECT code, name FROM countries').all(),
      ).toEqual([{ code: 'US', name: 'United States of America' }]);
    } finally {
      database.close();
    }
  });

  it('replaces previous associations when a movie is imported again', () => {
    // Arrange
    const database = createDatabase();
    const initialCsv = `${CSV_HEADER}\n1,Movie,Movie,en,Overview,2020-01-02,10.5,7.2,100,/poster,/backdrop,120,1000,2000,"[28]","[{""iso_3166_1"":""US"",""name"":""United States of America""}]"`;
    const updatedCsv = `${CSV_HEADER}\n1,Movie,Movie,en,Overview,2020-01-02,10.5,7.2,100,/poster,/backdrop,120,1000,2000,"[12]","[]"`;

    try {
      // Act
      upsertGenres(database, [
        { id: 28, name: 'Action' },
        { id: 12, name: 'Adventure' },
      ]);
      importMoviesCsv(database, initialCsv, '2026-11-16T00:00:00.000Z');
      importMoviesCsv(database, updatedCsv, '2026-11-17T00:00:00.000Z');

      // Assert
      expect(
        database.prepare('SELECT genre_id FROM movie_genres').all(),
      ).toEqual([{ genre_id: 12 }]);
      expect(
        database.prepare('SELECT country_code FROM production_countries').all(),
      ).toEqual([]);
    } finally {
      database.close();
    }
  });
});
