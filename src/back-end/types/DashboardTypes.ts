/**
 * Types pour les métriques du tableau de bord.
 * Tous les calculs sont effectués côté backend.
 * Les widgets frontend consomment simplement les valeurs fournies.
 */

/**
 * Métriques pour un film avec ROI (Retour sur Investissement).
 */
export type MovieROI = {
  id: number;
  title: string | null;
  release_date: string | null;
  poster_path: string | null;
  /** ROI en pourcentage, déjà calculé. Peut être positif ou négatif. */
  roi: number | null;
};

/**
 * Métriques de genre avec effectif.
 */
export type GenreWithCount = {
  /** Nom du genre */
  name: string;
  /** Nombre de films associés à ce genre */
  count: number;
};

/**
 * Métriques de genre avec note.
 */
export type GenreWithRating = {
  /** Nom du genre */
  name: string;
  /** Note moyenne (moyenne simple) */
  averageRating: number | null;
};

/**
 * Métriques de genre avec note pondérée.
 */
export type GenreWithWeightedRating = {
  /** Nom du genre */
  name: string;
  /** Note pondérée, calculée selon la formule validée */
  weightedRating: number | null;
};

/**
 * Métriques globales du dashboard.
 */
export type DashboardMetrics = {
  /** Film avec le meilleur ROI */
  mostProfitableMovie: MovieROI | null;
  /** Film avec le ROI le plus bas */
  leastProfitableMovie: MovieROI | null;
  /** Genre avec le plus de films */
  dominantGenre: GenreWithCount | null;
  /** Genre avec la meilleure note moyenne (simple) */
  topRatedGenre: GenreWithRating | null;
  /** Genre avec la meilleure note pondérée */
  topWeightedGenre: GenreWithWeightedRating | null;
  /** Nombre total de genres distincts */
  genreCount: number | null;
  /** Nombre total de films en base */
  movieCount: number | null;
  /** Note moyenne globale (simple) */
  averageRating: number | null;
  /** Durée moyenne des films */
  averageDuration: number | null;
  /** Pays de production le plus représenté */
  topProductionCountry: {
    name: string;
    count: number;
  } | null;
  /** Film le plus populaire */
  popularMovie: {
    id: number;
    title: string | null;
    release_date: string | null;
    poster_path: string | null;
    popularity: number | null;
  } | null;
  /** Film avec la meilleure note */
  topRatedMovie: {
    id: number;
    title: string | null;
    release_date: string | null;
    poster_path: string | null;
    vote_average: number | null;
  } | null;
};

/**
 * État de chargement pour un widget.
 */
export type WidgetState = 'loading' | 'success' | 'empty' | 'error';

/**
 * Réponse API pour les métriques du dashboard.
 */
export type DashboardMetricsResponse = {
  success: boolean;
  data: DashboardMetrics;
  error?: string;
};
