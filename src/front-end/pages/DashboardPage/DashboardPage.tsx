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
  DashboardMetrics,
  WidgetState,
} from '../../../back-end/types/DashboardTypes';
import './DashboardPage.css';

/**
 * État de chargement global du dashboard.
 */
type DashboardState = 'loading' | 'success' | 'error';

const DASHBOARD_ERROR_MESSAGE =
  'Impossible de charger les données du tableau de bord';

/**
 * Déduit l'état d'un widget à partir de la métrique reçue.
 * Une métrique absente correspond à un état vide, jamais à zéro.
 */
function getWidgetState(value: unknown): WidgetState {
  return value == null ? 'empty' : 'success';
}

/**
 * Convertit la métrique topRatedMovie du backend au format attendu par le widget.
 */
function toTopRatedMovie(data: DashboardMetrics | null) {
  if (data?.topRatedMovie?.vote_average == null) {
    return null;
  }
  return {
    title: data.topRatedMovie.title ?? 'Titre inconnu',
    releaseYear: data.topRatedMovie.release_date
      ? Number(data.topRatedMovie.release_date.slice(0, 4))
      : null,
    rating: data.topRatedMovie.vote_average,
    posterPath: data.topRatedMovie.poster_path ?? null,
  };
}

/**
 * Page du tableau de bord affichant tous les widgets.
 * Les données proviennent de l'API backend : GET /api/dashboard/metrics.
 */
export default function DashboardPage() {
  const [state, setState] = useState<DashboardState>('loading');
  const [data, setData] = useState<DashboardMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setState('loading');
      setError(null);
      try {
        const response = await fetch('/api/dashboard/metrics');
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const payload = (await response.json()) as {
          success: boolean;
          data: DashboardMetrics;
        };
        if (!payload.success) {
          throw new Error('Réponse invalide');
        }
        setData(payload.data);
        setState('success');
      } catch (fetchError) {
        console.error('Error fetching dashboard metrics:', fetchError);
        setError(DASHBOARD_ERROR_MESSAGE);
        setState('error');
      }
    };

    fetchDashboardData();
  }, []);

  const header = (
    <header className="app-header">
      <p className="dashboard-eyebrow">Films, genres et pays de production</p>
      <h1>Tableau de bord des films</h1>
      <p className="dashboard-intro">
        Retrouvez ici les principales informations sur les films de
        l&apos;application.
      </p>
    </header>
  );

  if (state === 'loading') {
    return (
      <main className="app-shell dashboard-page">
        {header}
        <section className="dashboard-widgets-grid" aria-label="Widgets">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="dashboard-widget-placeholder" role="status">
              Chargement…
            </div>
          ))}
        </section>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="app-shell dashboard-page">
        {header}
        <section className="dashboard-error" role="alert">
          <p>{error}</p>
        </section>
      </main>
    );
  }

  const widgetState = getWidgetState;
  const topRatedMovie = toTopRatedMovie(data);

  return (
    <main className="app-shell dashboard-page">
      {header}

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
          state={widgetState(data.topRatedMovie?.vote_average ?? null)}
          movie={topRatedMovie}
        />

        {/* Widget Genre dominant */}
        <DominantGenreWidget
          state={widgetState(data.dominantGenre)}
          genreName={data.dominantGenre?.name}
          movieCount={data.dominantGenre?.count}
        />

        {/* Widget Meilleure note par genre */}
        <TopRatedGenreWidget
          state={widgetState(data.topRatedGenre)}
          genreName={data.topRatedGenre?.name}
          averageRating={data.topRatedGenre?.averageRating}
        />

        {/* Widget Meilleure note pondérée par genre */}
        <TopWeightedGenreWidget
          state={widgetState(data.topWeightedGenre)}
          genreName={data.topWeightedGenre?.name}
          weightedRating={data.topWeightedGenre?.weightedRating}
        />

        {/* Widget Genres représentés */}
        <GenresRepresentedWidget
          state={widgetState(data.genreCount)}
          genreCount={data.genreCount}
        />

        {/* Widget Films en base */}
        <MovieDatabaseWidget
          state={widgetState(data.movieCount)}
          movieCount={data.movieCount ?? 0}
        />

        {/* Widget Note moyenne */}
        <AverageRatingWidget
          state={widgetState(data.averageRating)}
          averageRating={data.averageRating}
        />

        {/* Widget Durée moyenne */}
        <AverageDurationWidget
          state={widgetState(data.averageDuration)}
          averageDuration={data.averageDuration}
        />

        {/* Widget Pays de production dominant */}
        <TopProductionCountryWidget
          state={widgetState(data.topProductionCountry)}
          countryName={data.topProductionCountry?.name}
          movieCount={data.topProductionCountry?.count}
        />
      </section>
    </main>
  );
}
