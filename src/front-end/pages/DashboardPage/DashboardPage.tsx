import { useEffect, useState } from 'react';
import AverageDurationWidget from '../../components/AverageDurationWidget/AverageDurationWidget';
import AverageRatingWidget from '../../components/AverageRatingWidget/AverageRatingWidget';
import DominantGenreWidget from '../../components/DominantGenreWidget/DominantGenreWidget';
import GenresRepresentedWidget from '../../components/GenresRepresentedWidget/GenresRepresentedWidget';
import LeastProfitableMovieCard from '../../components/LeastProfitableMovieCard/LeastProfitableMovieCard';
import MovieDatabaseWidget from '../../components/MovieDatabaseWidget/MovieDatabaseWidget';
import MostProfitableMovieCard from '../../components/MostProfitableMovieCard/MostProfitableMovieCard';
import PopularMovieCard from '../../components/PopularMovieCard/PopularMovieCard';
import TopProductionCountryWidget from '../../components/TopProductionCountryWidget/TopProductionCountryWidget';
import TopRatedGenreWidget from '../../components/TopRatedGenreWidget/TopRatedGenreWidget';
import TopRatedMovieWidget from '../../components/TopRatedMovieWidget/TopRatedMovieWidget';
import TopWeightedGenreWidget from '../../components/TopWeightedGenreWidget/TopWeightedGenreWidget';
import type {
  MovieROI,
  GenreWithCount,
  GenreWithRating,
  GenreWithWeightedRating,
} from '../../../back-end/types/DashboardTypes';
import type { Movie, MovieDetails } from '../../../back-end/types/MoviesTypes';
import './DashboardPage.css';

/**
 * État de chargement global du dashboard.
 */
type DashboardState = 'loading' | 'success' | 'error';

/**
 * Données complètes du dashboard.
 */
type DashboardData = {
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
 * Page du tableau de bord affichant tous les widgets.
 */
export default function DashboardPage() {
  const [state, setState] = useState<DashboardState>('loading');
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setState('loading');
        setError(null);

        // Pour l'instant, on utilise des données mockées
        // En production, on appellerait : GET /api/dashboard/metrics
        const mockData: DashboardData = {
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

        setData(mockData);
        setState('success');
      } catch {
        setError('Impossible de charger les données du tableau de bord');
        setState('error');
      }
    };

    fetchDashboardData();
  }, []);

  if (state === 'loading') {
    return (
      <main className="app-shell dashboard-page">
        <header className="app-header">
          <p className="dashboard-eyebrow">
            Films, genres et pays de production
          </p>
          <h1>Tableau de bord des films</h1>
          <p className="dashboard-intro">
            Retrouvez ici les principales informations sur les films de
            l&apos;application.
          </p>
        </header>

        <section className="dashboard-widgets-grid" aria-label="Widgets">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="dashboard-widget-placeholder" role="status">
              Chargement...
            </div>
          ))}
        </section>
      </main>
    );
  }

  if (state === 'error') {
    return (
      <main className="app-shell dashboard-page">
        <header className="app-header">
          <p className="dashboard-eyebrow">
            Films, genres et pays de production
          </p>
          <h1>Tableau de bord des films</h1>
          <p className="dashboard-intro">
            Retrouvez ici les principales informations sur les films de
            l&apos;application.
          </p>
        </header>

        <section className="dashboard-error" role="alert">
          <p>{error}</p>
        </section>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="app-shell dashboard-page">
        <header className="app-header">
          <p className="dashboard-eyebrow">
            Films, genres et pays de production
          </p>
          <h1>Tableau de bord des films</h1>
          <p className="dashboard-intro">
            Retrouvez ici les principales informations sur les films de
            l&apos;application.
          </p>
        </header>

        <section
          className="dashboard-empty-state"
          aria-labelledby="dashboard-empty-state-title"
        >
          <p className="dashboard-section-label">Widgets</p>
          <h2 id="dashboard-empty-state-title">Aucune donnée disponible</h2>
          <p>Aucune donnée n&apos;est disponible pour le tableau de bord.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell dashboard-page">
      <header className="app-header">
        <p className="dashboard-eyebrow">Films, genres et pays de production</p>
        <h1>Tableau de bord des films</h1>
        <p className="dashboard-intro">
          Retrouvez ici les principales informations sur les films de
          l&apos;application.
        </p>
      </header>

      <section className="dashboard-widgets-grid" aria-label="Widgets">
        {/* Widget Film le plus rentable */}
        <MostProfitableMovieCard
          movie={data.mostProfitableMovie}
          loading={false}
          error={null}
        />

        {/* Widget Film le moins rentable */}
        <LeastProfitableMovieCard
          movie={data.leastProfitableMovie}
          loading={false}
          error={null}
        />

        {/* Widget Film le plus populaire */}
        <PopularMovieCard
          movie={data.popularMovie}
          loading={false}
          error={null}
        />

        {/* Widget Film le mieux noté */}
        <TopRatedMovieWidget
          movie={data.topRatedMovie}
          loading={false}
          error={null}
        />

        {/* Widget Genre dominant */}
        <DominantGenreWidget
          state="success"
          genreName={data.dominantGenre?.name}
          movieCount={data.dominantGenre?.count}
        />

        {/* Widget Meilleure note par genre */}
        <TopRatedGenreWidget
          state="success"
          genreName={data.topRatedGenre?.name}
          averageRating={data.topRatedGenre?.averageRating}
        />

        {/* Widget Meilleure note pondérée par genre */}
        <TopWeightedGenreWidget
          state="success"
          genreName={data.topWeightedGenre?.name}
          weightedRating={data.topWeightedGenre?.weightedRating}
        />

        {/* Widget Genres représentés */}
        <GenresRepresentedWidget state="success" genreCount={data.genreCount} />

        {/* Widget Films en base */}
        <MovieDatabaseWidget state="success" movieCount={data.movieCount} />

        {/* Widget Note moyenne */}
        <AverageRatingWidget
          state="success"
          averageRating={data.averageRating}
        />

        {/* Widget Durée moyenne */}
        <AverageDurationWidget
          state="success"
          averageDuration={data.averageDuration}
        />

        {/* Widget Pays de production dominant */}
        <TopProductionCountryWidget
          state="success"
          countryName={data.topProductionCountry?.name}
          movieCount={data.topProductionCountry?.count}
        />
      </section>
    </main>
  );
}
