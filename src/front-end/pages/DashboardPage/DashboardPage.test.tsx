// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import DashboardPage from './DashboardPage';
import { getDashboardData } from './dashboard-data';

vi.mock('./dashboard-data', { spy: true });

afterEach(cleanup);

describe('DashboardPage', () => {
  it('renders the header with title and description', () => {
    render(<DashboardPage />);

    expect(
      screen.getByText('Films, genres et pays de production'),
    ).toBeTruthy();
    expect(screen.getByText('Tableau de bord des films')).toBeTruthy();
    expect(
      screen.getByText(
        "Retrouvez ici les principales informations sur les films de l'application.",
      ),
    ).toBeTruthy();
  });

  it('has correct heading structure', () => {
    render(<DashboardPage />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Tableau de bord des films',
      }),
    ).toBeTruthy();
  });

  it('renders all widgets when data is loaded', async () => {
    render(<DashboardPage />);

    // Vérifier que tous les widgets sont visibles via leurs classes CSS uniques
    // Widgets Cards (Film) - vérifier le label
    expect(
      screen.getByText((content, element) => {
        return (
          element?.classList.contains('most-profitable-movie-card__label') &&
          content === 'Film le plus rentable'
        );
      }),
    ).toBeTruthy();
    expect(
      screen.getByText((content, element) => {
        return (
          element?.classList.contains('least-profitable-movie-card__label') &&
          content === 'Film le moins rentable'
        );
      }),
    ).toBeTruthy();
    expect(
      screen.getByText((content, element) => {
        return (
          element?.classList.contains('popular-movie-card__label') &&
          content === 'Film le plus populaire'
        );
      }),
    ).toBeTruthy();

    // Widgets avec h2 - vérifier le titre
    expect(
      screen.getByRole('heading', { name: 'Film le mieux noté' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Genre dominant' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Meilleure note' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Meilleure note pondérée' }),
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Genres représentés' }),
    ).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Films en base' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Note moyenne' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Durée moyenne' })).toBeTruthy();
    expect(
      screen.getByRole('heading', { name: 'Pays le plus représenté' }),
    ).toBeTruthy();
  });

  it('renders widgets in a grid layout', () => {
    render(<DashboardPage />);

    const grid = screen.getByLabelText('Widgets');
    expect(grid).toBeTruthy();
    expect(grid.className).toContain('dashboard-widgets-grid');
  });

  it('renders widget content with mock data', async () => {
    render(<DashboardPage />);

    // Vérifier que les widgets affichent les données mockées avec des sélecteurs uniques
    expect(
      screen.getByText((content, element) => {
        return (
          element?.classList.contains('dominant-genre-widget__genre-name') &&
          content === 'Drame'
        );
      }),
    ).toBeTruthy();
    expect(
      screen.getByText((content, element) => {
        return (
          element?.classList.contains('dominant-genre-widget__value') &&
          content === '322 films'
        );
      }),
    ).toBeTruthy();
    expect(
      screen.getByText((content, element) => {
        return (
          element?.classList.contains('top-rated-genre-widget__genre-name') &&
          content === 'Animation'
        );
      }),
    ).toBeTruthy();
    expect(
      screen.getByText((content, element) => {
        return (
          element?.classList.contains('top-rated-genre-widget__value') &&
          content === '7,41 / 10'
        );
      }),
    ).toBeTruthy();
    expect(
      screen.getByText((content, element) => {
        return (
          element?.classList.contains(
            'top-weighted-genre-widget__genre-name',
          ) && content === 'Animation'
        );
      }),
    ).toBeTruthy();
    expect(
      screen.getByText((content, element) => {
        return (
          element?.classList.contains('top-weighted-genre-widget__value') &&
          content === '7,68 / 10'
        );
      }),
    ).toBeTruthy();
    expect(
      screen.getByText((content, element) => {
        return (
          element?.classList.contains('genres-represented-widget__value') &&
          content === '19 genres'
        );
      }),
    ).toBeTruthy();
    expect(
      screen.getByText((content, element) => {
        return (
          element?.classList.contains('movie-database-widget__value') &&
          content.includes('1 500 films')
        );
      }),
    ).toBeTruthy();
  });

  it('renders the empty state when no data is available', () => {
    vi.mocked(getDashboardData).mockReturnValueOnce(null);

    render(<DashboardPage />);

    expect(
      screen.getByRole('heading', { name: 'Aucune donnée disponible' }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Aucune donnée n'est disponible pour le tableau de bord.",
      ),
    ).toBeTruthy();
    expect(
      screen.queryByText((content, element) =>
        element?.classList.contains('dominant-genre-widget__genre-name'),
      ),
    ).toBeNull();
  });

  it('renders the error state when loading fails', () => {
    vi.mocked(getDashboardData).mockImplementationOnce(() => {
      throw new Error('Erreur réseau');
    });

    render(<DashboardPage />);

    const alert = screen.getByRole('alert');
    expect(alert.className).toContain('dashboard-error');
    expect(
      screen.getByText('Impossible de charger les données du tableau de bord'),
    ).toBeTruthy();
  });
});
