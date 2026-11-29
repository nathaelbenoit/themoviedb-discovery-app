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
import { type DashboardData, getDashboardData } from './dashboard-data';
import './DashboardPage.css';

/**
 * État de chargement global du dashboard.
 */
type DashboardState = 'loading' | 'success' | 'error';

/**
 * Page du tableau de bord affichant tous les widgets.
 */
export default function DashboardPage() {
  const [state, setState] = useState<DashboardState>('loading');
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setData(getDashboardData());
        setState('success');
      } catch {
        setError('Impossible de charger les données du tableau de bord');
        setState('error');
      }
    };

    loadDashboardData();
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
