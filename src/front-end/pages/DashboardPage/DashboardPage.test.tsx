// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import DashboardPage from './DashboardPage';
import type { DashboardMetrics } from '../../../back-end/types/DashboardTypes';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const metrics: DashboardMetrics = {
  mostProfitableMovie: {
    id: 1,
    title: 'Avatar',
    release_date: '2009-12-16',
    poster_path: '/avatar.jpg',
    roi: 69667.36,
  },
  leastProfitableMovie: {
    id: 2,
    title: 'Le film à perte',
    release_date: '2023-06-20',
    poster_path: '/perte.jpg',
    roi: -100,
  },
  dominantGenre: { name: 'Drame', count: 322 },
  topRatedGenre: { name: 'Animation', averageRating: 7.41 },
  topWeightedGenre: { name: 'Animation', weightedRating: 7.68 },
  genreCount: 19,
  movieCount: 1500,
  averageRating: 6.5,
  averageDuration: 107,
  topProductionCountry: { name: 'États-Unis', count: 850 },
  popularMovie: {
    id: 3,
    title: 'Film populaire',
    release_date: '2024-03-10',
    poster_path: '/populaire.jpg',
    popularity: 1036.49,
  },
  topRatedMovie: {
    id: 4,
    title: 'The Shawshank Redemption',
    release_date: '1994-09-23',
    poster_path: '/shawshank.jpg',
    vote_average: 8.7,
  },
};

function stubFetchWith(payload: unknown, ok = true) {
  vi.stubGlobal(
    'fetch',
    vi.fn(() =>
      Promise.resolve({
        ok,
        status: ok ? 200 : 500,
        json: () => Promise.resolve(payload),
      }),
    ),
  );
}

describe('DashboardPage', () => {
  it('renders the header with title and description', async () => {
    stubFetchWith({ success: true, data: metrics });
    render(<DashboardPage />);

    expect(
      screen.getByText('Films, genres et pays de production'),
    ).toBeTruthy();
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Tableau de bord des films',
      }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Retrouvez ici les principales informations sur les films de l'application.",
      ),
    ).toBeTruthy();
  });

  it('fetches metrics from the dashboard API', async () => {
    stubFetchWith({ success: true, data: metrics });
    render(<DashboardPage />);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/dashboard/metrics');
    });
  });

  it('renders an accessible error state when the API reports a failure', async () => {
    stubFetchWith({ success: false, error: 'boom' });
    render(<DashboardPage />);

    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(
      screen.getByText('Impossible de charger les données du tableau de bord'),
    ).toBeTruthy();
  });

  it('renders loading placeholders before the data arrives', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => undefined)),
    );
    render(<DashboardPage />);

    const grid = screen.getByLabelText('Widgets');
    expect(grid.className).toContain('dashboard-widgets-grid');
    expect(screen.getAllByRole('status')).toHaveLength(12);
  });

  it('renders an accessible error state when the API fails', async () => {
    stubFetchWith({ success: false }, false);
    render(<DashboardPage />);

    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(
      screen.getByText('Impossible de charger les données du tableau de bord'),
    ).toBeTruthy();
  });

  it('renders all twelve widgets with the fetched data', async () => {
    stubFetchWith({ success: true, data: metrics });
    render(<DashboardPage />);

    // Cartes films : le titre du film est affiché, pas le nom du widget.
    expect(await screen.findByText('Avatar')).toBeTruthy();
    expect(screen.getByText('Le film à perte')).toBeTruthy();
    expect(screen.getByText('Film populaire')).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'The Shawshank Redemption' }),
    ).toBeTruthy();

    // Widgets indicateurs : libellé explicite et valeur fournie.
    expect(screen.getByText('Genre dominant')).toBeTruthy();
    expect(screen.getByText('Drame')).toBeTruthy();
    expect(screen.getByText('322 films')).toBeTruthy();
    expect(screen.getByText('Meilleure note')).toBeTruthy();
    expect(screen.getByText('7,41 / 10')).toBeTruthy();
    expect(screen.getByText('Meilleure note pondérée')).toBeTruthy();
    expect(screen.getByText('7,68 / 10')).toBeTruthy();
    expect(screen.getByText('Genres représentés')).toBeTruthy();
    expect(screen.getByText('19 genres')).toBeTruthy();
    expect(screen.getByText('Films en base')).toBeTruthy();
    expect(
      screen.getByText((content, element) =>
        Boolean(
          element?.classList.contains('movie-database-widget__value') &&
          /1[\s\u00a0\u202f]?500 films disponibles/.test(content),
        ),
      ),
    ).toBeTruthy();
    expect(screen.getByText('Note moyenne')).toBeTruthy();
    expect(screen.getByText('6,50 / 10')).toBeTruthy();
    expect(screen.getByText('Durée moyenne')).toBeTruthy();
    expect(screen.getByText('107 min')).toBeTruthy();
    expect(screen.getByText('Pays le plus représenté')).toBeTruthy();
    expect(screen.getByText('États-Unis')).toBeTruthy();
    expect(screen.getByText('850 films')).toBeTruthy();
  });

  it('renders each widget in an empty state when its metric is missing', async () => {
    stubFetchWith({
      success: true,
      data: {
        ...metrics,
        dominantGenre: null,
        topRatedGenre: null,
        topWeightedGenre: null,
        genreCount: null,
        movieCount: null,
        averageRating: null,
        averageDuration: null,
        topProductionCountry: null,
        topRatedMovie: null,
        popularMovie: null,
        mostProfitableMovie: null,
        leastProfitableMovie: null,
      },
    });
    render(<DashboardPage />);

    expect(await screen.findByText('Aucun genre connu')).toBeTruthy();
    expect(screen.getAllByText('Aucun genre noté')).toHaveLength(2);
    expect(screen.getAllByText('Aucune donnée disponible')).toHaveLength(4);
    expect(screen.getByText('0 film disponible')).toBeTruthy();
    expect(screen.getByText('Aucune note disponible.')).toBeTruthy();
    expect(screen.getByText('Aucune durée disponible.')).toBeTruthy();
    expect(screen.getByText('Aucun pays connu.')).toBeTruthy();
    expect(screen.getByText('Aucun film noté disponible.')).toBeTruthy();
  });

  it('keeps the top rated movie readable when its metadata is missing', async () => {
    stubFetchWith({
      success: true,
      data: {
        ...metrics,
        topRatedMovie: {
          id: 4,
          title: null,
          release_date: null,
          poster_path: null,
          vote_average: 8.7,
        },
      },
    });
    render(<DashboardPage />);

    expect(await screen.findByText('Titre inconnu')).toBeTruthy();
    expect(screen.getByText('Année inconnue · 8,7 / 10')).toBeTruthy();
    expect(
      screen.getByRole('img', { name: 'Affiche indisponible' }),
    ).toBeTruthy();
  });
});
