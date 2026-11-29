import type { DatabaseSync } from 'node:sqlite';
import type {
  GenreWithCount,
  GenreWithRating,
  GenreWithWeightedRating,
  MovieROI,
} from '../types/DashboardTypes';
import type { DashboardMetrics } from '../types/DashboardTypes';
import type { StoredMovie } from '../types/MoviesTypes';

/**
 * Formule de pondération validée pour la note pondérée.
 *
 * La note pondérée prend en compte à la fois la note moyenne et le nombre de votes
 * pour donner plus de poids aux films avec un grand nombre de votes.
 *
 * Formule : weighted_rating = (vote_average * vote_count) / (vote_count + MIN_VOTES)
 * où MIN_VOTES est un paramètre de normalisation (ex: 10)
 *
 * Règles d'éligibilité :
 * - Le film doit avoir vote_average > 0
 * - Le film doit avoir vote_count > 0
 * - Les genres sans films éligibles ne sont pas affichés comme notés zéro
 */
const MIN_VOTES_FOR_WEIGHTED_RATING = 10;

/**
 * Nombre minimal d'évaluations pour être éligible au titre de film le mieux noté.
 *
 * Un film avec très peu de votes (ex: 10/10 avec 2 votes) n'est pas représentatif
 * et fausserait le classement face aux films validés par un large public.
 */
const MIN_VOTES_FOR_TOP_RATED_MOVIE = 500;

/**
 * Calcule le ROI pour un film.
 * ROI (%) = ((revenue - budget) / budget) * 100
 *
 * Règles d'éligibilité :
 * - Le film doit avoir un budget > 0
 * - Le film doit avoir un revenue >= 0
 */
function calculateROI(
  budget: number | null,
  revenue: number | null,
): number | null {
  if (budget == null || revenue == null || budget <= 0) {
    return null;
  }
  return ((revenue - budget) / budget) * 100;
}

/**
 * Récupère toutes les métriques du dashboard.
 */
export function getDashboardMetrics(database: DatabaseSync): DashboardMetrics {
  const movies = getMovies(database);

  return {
    mostProfitableMovie: getMostProfitableMovie(movies),
    leastProfitableMovie: getLeastProfitableMovie(movies),
    dominantGenre: getDominantGenre(database),
    topRatedGenre: getTopRatedGenre(database),
    topWeightedGenre: getTopWeightedGenre(database),
    genreCount: getGenreCount(database),
    movieCount: movies.length > 0 ? movies.length : null,
    averageRating: getAverageRating(movies),
    averageDuration: getAverageDuration(movies),
    topProductionCountry: getTopProductionCountry(database),
    popularMovie: getPopularMovie(movies),
    topRatedMovie: getTopRatedMovie(movies),
  };
}

/**
 * Récupère le film avec le meilleur ROI.
 */
function getMostProfitableMovie(movies: StoredMovie[]): MovieROI | null {
  const moviesWithROI = movies
    .map((movie) => ({
      ...movie,
      roi: calculateROI(movie.budget, movie.revenue),
    }))
    .filter((movie) => movie.roi !== null) as MovieROI[];

  if (moviesWithROI.length === 0) {
    return null;
  }

  return moviesWithROI.reduce((best, current) =>
    best.roi != null && current.roi != null && current.roi > best.roi
      ? current
      : best,
  );
}

/**
 * Récupère le film avec le ROI le plus bas.
 */
function getLeastProfitableMovie(movies: StoredMovie[]): MovieROI | null {
  const moviesWithROI = movies
    .map((movie) => ({
      ...movie,
      roi: calculateROI(movie.budget, movie.revenue),
    }))
    .filter((movie) => movie.roi !== null) as MovieROI[];

  if (moviesWithROI.length === 0) {
    return null;
  }

  return moviesWithROI.reduce((worst, current) =>
    worst.roi != null && current.roi != null && current.roi < worst.roi
      ? current
      : worst,
  );
}

/**
 * Récupère le genre dominant (avec le plus de films).
 */
function getDominantGenre(database: DatabaseSync): GenreWithCount | null {
  const result = database
    .prepare(`
      SELECT g.name, COUNT(mg.movie_id) as count
      FROM genres g
      JOIN movie_genres mg ON g.id = mg.genre_id
      GROUP BY g.id, g.name
      ORDER BY count DESC
      LIMIT 1
    `)
    .get() as { name: string; count: number } | undefined;

  return result ? { name: result.name, count: result.count } : null;
}

/**
 * Récupère le genre avec la meilleure note moyenne (simple).
 */
function getTopRatedGenre(database: DatabaseSync): GenreWithRating | null {
  const result = database
    .prepare(`
      SELECT g.name, AVG(m.vote_average) as averageRating
      FROM genres g
      JOIN movie_genres mg ON g.id = mg.genre_id
      JOIN movies m ON mg.movie_id = m.id
      WHERE m.vote_average > 0
      GROUP BY g.id, g.name
      ORDER BY averageRating DESC
      LIMIT 1
    `)
    .get() as { name: string; averageRating: number } | undefined;

  return result
    ? { name: result.name, averageRating: result.averageRating }
    : null;
}

/**
 * Récupère le genre avec la meilleure note pondérée.
 */
function getTopWeightedGenre(
  database: DatabaseSync,
): GenreWithWeightedRating | null {
  const result = database
    .prepare(`
      SELECT g.name, 
             SUM(m.vote_average * m.vote_count) / SUM(m.vote_count + ?) as weightedRating
      FROM genres g
      JOIN movie_genres mg ON g.id = mg.genre_id
      JOIN movies m ON mg.movie_id = m.id
      WHERE m.vote_average > 0 AND m.vote_count > 0
      GROUP BY g.id, g.name
      ORDER BY weightedRating DESC
      LIMIT 1
    `)
    .get(MIN_VOTES_FOR_WEIGHTED_RATING) as
    | {
        name: string;
        weightedRating: number;
      }
    | undefined;

  return result
    ? { name: result.name, weightedRating: result.weightedRating }
    : null;
}

/**
 * Récupère le nombre de genres distincts.
 */
function getGenreCount(database: DatabaseSync): number | null {
  // COUNT(*) renvoie toujours une ligne, même pour une table vide.
  const result = database
    .prepare('SELECT COUNT(*) as count FROM genres')
    .get() as { count: number };

  return result.count;
}

/**
 * Récupère la note moyenne globale (simple).
 */
function getAverageRating(movies: StoredMovie[]): number | null {
  const moviesWithRating = movies.filter(
    (movie): movie is StoredMovie & { vote_average: number } =>
      movie.vote_average != null && movie.vote_average > 0,
  );

  if (moviesWithRating.length === 0) {
    return null;
  }

  const sum = moviesWithRating.reduce(
    (acc, movie) => acc + movie.vote_average,
    0,
  );
  return sum / moviesWithRating.length;
}

/**
 * Récupère la durée moyenne des films.
 */
function getAverageDuration(movies: StoredMovie[]): number | null {
  const moviesWithDuration = movies.filter(
    (movie): movie is StoredMovie & { runtime_minutes: number } =>
      movie.runtime_minutes != null && movie.runtime_minutes > 0,
  );

  if (moviesWithDuration.length === 0) {
    return null;
  }

  const sum = moviesWithDuration.reduce(
    (acc, movie) => acc + movie.runtime_minutes,
    0,
  );
  return sum / moviesWithDuration.length;
}

/**
 * Récupère le pays de production le plus représenté.
 */
function getTopProductionCountry(
  database: DatabaseSync,
): { name: string; count: number } | null {
  const result = database
    .prepare(`
      SELECT c.name, COUNT(pc.movie_id) as count
      FROM countries c
      JOIN production_countries pc ON c.code = pc.country_code
      GROUP BY c.code, c.name
      ORDER BY count DESC
      LIMIT 1
    `)
    .get() as { name: string; count: number } | undefined;

  return result ? { name: result.name, count: result.count } : null;
}

/**
 * Récupère le film le plus populaire.
 */
function getPopularMovie(movies: StoredMovie[]): {
  id: number;
  title: string | null;
  release_date: string | null;
  poster_path: string | null;
  popularity: number | null;
} | null {
  if (movies.length === 0) {
    return null;
  }

  return movies.reduce((best, current) =>
    best.popularity != null &&
    current.popularity != null &&
    current.popularity > best.popularity
      ? current
      : best,
  );
}

/**
 * Récupère le film avec la meilleure note.
 *
 * Règles d'éligibilité :
 * - Le film doit avoir vote_average > 0
 * - Le film doit avoir au moins MIN_VOTES_FOR_TOP_RATED_MOVIE évaluations
 */
function getTopRatedMovie(movies: StoredMovie[]): {
  id: number;
  title: string | null;
  release_date: string | null;
  poster_path: string | null;
  vote_average: number | null;
} | null {
  const moviesWithRating = movies.filter(
    (movie) =>
      movie.vote_average != null &&
      movie.vote_average > 0 &&
      movie.vote_count != null &&
      movie.vote_count >= MIN_VOTES_FOR_TOP_RATED_MOVIE,
  );

  if (moviesWithRating.length === 0) {
    return null;
  }

  return moviesWithRating.reduce((best, current) =>
    best.vote_average != null &&
    current.vote_average != null &&
    current.vote_average > best.vote_average
      ? current
      : best,
  );
}

/**
 * Récupère tous les films.
 */
function getMovies(database: DatabaseSync): StoredMovie[] {
  return database
    .prepare(`
      SELECT 
        id,
        title,
        original_title,
        original_language,
        overview,
        release_date,
        release_year,
        popularity,
        vote_average,
        vote_count,
        poster_path,
        backdrop_path,
        runtime_minutes,
        budget,
        revenue,
        collected_at
      FROM movies ORDER BY id ASC
    `)
    .all() as StoredMovie[];
}
