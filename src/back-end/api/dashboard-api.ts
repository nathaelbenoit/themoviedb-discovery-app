import type { Express, Request, RequestHandler, Response } from 'express';
import { getDatabase } from '../database/schema';
import { getDashboardMetrics } from '../database/dashboard-repository';

/**
 * Registre les endpoints de l'API Dashboard.
 */
export function registerDashboardApi(app: Express): void {
  /**
   * GET /api/dashboard/metrics
   * Récupère toutes les métriques du tableau de bord.
   *
   * Retourne :
   * - mostProfitableMovie : Film avec le meilleur ROI
   * - leastProfitableMovie : Film avec le ROI le plus bas
   * - dominantGenre : Genre avec le plus de films
   * - topRatedGenre : Genre avec la meilleure note moyenne
   * - topWeightedGenre : Genre avec la meilleure note pondérée
   * - genreCount : Nombre de genres distincts
   * - movieCount : Nombre total de films
   * - averageRating : Note moyenne globale
   * - averageDuration : Durée moyenne des films
   * - topProductionCountry : Pays de production le plus représenté
   * - popularMovie : Film le plus populaire
   * - topRatedMovie : Film avec la meilleure note
   */
  app.get('/api/dashboard/metrics', (async (req: Request, res: Response) => {
    try {
      const database = getDatabase();
      const metrics = getDashboardMetrics(database);

      res.json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      console.error('Error fetching dashboard metrics:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch dashboard metrics',
      });
    }
  }) as RequestHandler);

  /**
   * GET /api/dashboard/metrics/most-profitable-movie
   * Récupère le film avec le meilleur ROI.
   */
  app.get('/api/dashboard/metrics/most-profitable-movie', (async (
    req: Request,
    res: Response,
  ) => {
    try {
      const database = getDatabase();
      const metrics = getDashboardMetrics(database);

      res.json({
        success: true,
        data: metrics.mostProfitableMovie,
      });
    } catch (error) {
      console.error('Error fetching most profitable movie:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch most profitable movie',
      });
    }
  }) as RequestHandler);

  /**
   * GET /api/dashboard/metrics/least-profitable-movie
   * Récupère le film avec le ROI le plus bas.
   */
  app.get('/api/dashboard/metrics/least-profitable-movie', (async (
    req: Request,
    res: Response,
  ) => {
    try {
      const database = getDatabase();
      const metrics = getDashboardMetrics(database);

      res.json({
        success: true,
        data: metrics.leastProfitableMovie,
      });
    } catch (error) {
      console.error('Error fetching least profitable movie:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch least profitable movie',
      });
    }
  }) as RequestHandler);

  /**
   * GET /api/dashboard/metrics/dominant-genre
   * Récupère le genre dominant.
   */
  app.get('/api/dashboard/metrics/dominant-genre', (async (
    req: Request,
    res: Response,
  ) => {
    try {
      const database = getDatabase();
      const metrics = getDashboardMetrics(database);

      res.json({
        success: true,
        data: metrics.dominantGenre,
      });
    } catch (error) {
      console.error('Error fetching dominant genre:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch dominant genre',
      });
    }
  }) as RequestHandler);

  /**
   * GET /api/dashboard/metrics/top-rated-genre
   * Récupère le genre avec la meilleure note moyenne.
   */
  app.get('/api/dashboard/metrics/top-rated-genre', (async (
    req: Request,
    res: Response,
  ) => {
    try {
      const database = getDatabase();
      const metrics = getDashboardMetrics(database);

      res.json({
        success: true,
        data: metrics.topRatedGenre,
      });
    } catch (error) {
      console.error('Error fetching top rated genre:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch top rated genre',
      });
    }
  }) as RequestHandler);

  /**
   * GET /api/dashboard/metrics/top-weighted-genre
   * Récupère le genre avec la meilleure note pondérée.
   */
  app.get('/api/dashboard/metrics/top-weighted-genre', (async (
    req: Request,
    res: Response,
  ) => {
    try {
      const database = getDatabase();
      const metrics = getDashboardMetrics(database);

      res.json({
        success: true,
        data: metrics.topWeightedGenre,
      });
    } catch (error) {
      console.error('Error fetching top weighted genre:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch top weighted genre',
      });
    }
  }) as RequestHandler);

  /**
   * GET /api/dashboard/metrics/genres-represented
   * Récupère le nombre de genres distincts.
   */
  app.get('/api/dashboard/metrics/genres-represented', (async (
    req: Request,
    res: Response,
  ) => {
    try {
      const database = getDatabase();
      const metrics = getDashboardMetrics(database);

      res.json({
        success: true,
        data: metrics.genreCount,
      });
    } catch (error) {
      console.error('Error fetching genres represented:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch genres represented',
      });
    }
  }) as RequestHandler);

  /**
   * GET /api/dashboard/metrics/movie-count
   * Récupère le nombre total de films.
   */
  app.get('/api/dashboard/metrics/movie-count', (async (
    req: Request,
    res: Response,
  ) => {
    try {
      const database = getDatabase();
      const metrics = getDashboardMetrics(database);

      res.json({
        success: true,
        data: metrics.movieCount,
      });
    } catch (error) {
      console.error('Error fetching movie count:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch movie count',
      });
    }
  }) as RequestHandler);

  /**
   * GET /api/dashboard/metrics/average-rating
   * Récupère la note moyenne globale.
   */
  app.get('/api/dashboard/metrics/average-rating', (async (
    req: Request,
    res: Response,
  ) => {
    try {
      const database = getDatabase();
      const metrics = getDashboardMetrics(database);

      res.json({
        success: true,
        data: metrics.averageRating,
      });
    } catch (error) {
      console.error('Error fetching average rating:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch average rating',
      });
    }
  }) as RequestHandler);

  /**
   * GET /api/dashboard/metrics/average-duration
   * Récupère la durée moyenne des films.
   */
  app.get('/api/dashboard/metrics/average-duration', (async (
    req: Request,
    res: Response,
  ) => {
    try {
      const database = getDatabase();
      const metrics = getDashboardMetrics(database);

      res.json({
        success: true,
        data: metrics.averageDuration,
      });
    } catch (error) {
      console.error('Error fetching average duration:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch average duration',
      });
    }
  }) as RequestHandler);

  /**
   * GET /api/dashboard/metrics/top-production-country
   * Récupère le pays de production le plus représenté.
   */
  app.get('/api/dashboard/metrics/top-production-country', (async (
    req: Request,
    res: Response,
  ) => {
    try {
      const database = getDatabase();
      const metrics = getDashboardMetrics(database);

      res.json({
        success: true,
        data: metrics.topProductionCountry,
      });
    } catch (error) {
      console.error('Error fetching top production country:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch top production country',
      });
    }
  }) as RequestHandler);

  /**
   * GET /api/dashboard/metrics/popular-movie
   * Récupère le film le plus populaire.
   */
  app.get('/api/dashboard/metrics/popular-movie', (async (
    req: Request,
    res: Response,
  ) => {
    try {
      const database = getDatabase();
      const metrics = getDashboardMetrics(database);

      res.json({
        success: true,
        data: metrics.popularMovie,
      });
    } catch (error) {
      console.error('Error fetching popular movie:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch popular movie',
      });
    }
  }) as RequestHandler);

  /**
   * GET /api/dashboard/metrics/top-rated-movie
   * Récupère le film avec la meilleure note.
   */
  app.get('/api/dashboard/metrics/top-rated-movie', (async (
    req: Request,
    res: Response,
  ) => {
    try {
      const database = getDatabase();
      const metrics = getDashboardMetrics(database);

      res.json({
        success: true,
        data: metrics.topRatedMovie,
      });
    } catch (error) {
      console.error('Error fetching top rated movie:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch top rated movie',
      });
    }
  }) as RequestHandler);
}
