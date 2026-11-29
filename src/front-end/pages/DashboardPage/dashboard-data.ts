import type {
  MovieROI,
  GenreWithCount,
  GenreWithRating,
  GenreWithWeightedRating,
} from '../../../back-end/types/DashboardTypes';
import type { Movie, MovieDetails } from '../../../back-end/types/MoviesTypes';

/**
 * Données complètes du dashboard.
 */
export type DashboardData = {
  mostProfitableMovie: MovieROI | null;
  leastProfitableMovie: MovieROI | null;
  dominantGenre: GenreWithCount | null;
  topRatedGenre: GenreWithRating | null;
  topWeightedGenre: GenreWithWeightedRating | null;
  genreCount: number | null;
  movieCount: number | null;
  averageRating: number | null;
  averageDuration: number | null;
  topProductionCountry: { name: string; count: number } | null;
  popularMovie:
    | (Pick<
        Movie,
        'id' | 'title' | 'release_date' | 'poster_path' | 'popularity'
      > & {
        title?: string | null;
        release_date?: string | null;
        poster_path?: string | null;
        popularity?: number | null;
      })
    | null;
  topRatedMovie:
    | (Pick<
        MovieDetails,
        'id' | 'title' | 'release_date' | 'poster_path' | 'vote_average'
      > & {
        title?: string | null;
        release_date?: string | null;
        poster_path?: string | null;
        vote_average?: number | null;
      })
    | null;
};

/**
 * Récupère les données du tableau de bord.
 *
 * Pour l'instant, on utilise des données mockées.
 * En production, on appellerait : GET /api/dashboard/metrics
 */
export function getDashboardData(): DashboardData | null {
  return {
    mostProfitableMovie: {
      id: 123,
      title: 'Film le plus rentable',
      release_date: '2024-01-15',
      poster_path: '/profitable-movie.jpg',
      roi: 69667.36,
    },
    leastProfitableMovie: {
      id: 456,
      title: 'Film le moins rentable',
      release_date: '2023-06-20',
      poster_path: '/least-profitable-movie.jpg',
      roi: -100,
    },
    dominantGenre: {
      name: 'Drame',
      count: 322,
    },
    topRatedGenre: {
      name: 'Animation',
      averageRating: 7.41,
    },
    topWeightedGenre: {
      name: 'Animation',
      weightedRating: 7.68,
    },
    genreCount: 19,
    movieCount: 1500,
    averageRating: 6.5,
    averageDuration: 120,
    topProductionCountry: {
      name: 'États-Unis',
      count: 850,
    },
    popularMovie: {
      id: 789,
      title: 'Film le plus populaire',
      release_date: '2024-03-10',
      poster_path: '/popular-movie.jpg',
      popularity: 1036.49,
    },
    topRatedMovie: {
      id: 101,
      title: 'Film le mieux noté',
      release_date: '2023-12-01',
      poster_path: '/top-rated-movie.jpg',
      vote_average: 8.5,
    },
  };
}
