import type { Express, Request, RequestHandler, Response } from 'express';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerDashboardApi } from './dashboard-api';
import type { DashboardMetrics } from '../types/DashboardTypes';

const { getDashboardMetricsMock } = vi.hoisted(() => ({
  getDashboardMetricsMock: vi.fn(),
}));

vi.mock('../database/schema', () => ({
  getDatabase: () => 'mock-database',
}));

vi.mock('../database/dashboard-repository', () => ({
  getDashboardMetrics: getDashboardMetricsMock,
}));

type RouteHandler = (
  req: Request,
  res: Response,
  next: (error?: unknown) => void,
) => void | Promise<void>;

const handlers = new Map<string, RouteHandler>();
const app = {
  get: (path: string, handler: RequestHandler) => handlers.set(path, handler),
} as unknown as Express;

function getHandler(path: string): RouteHandler {
  const handler = handlers.get(path);
  if (!handler) throw new Error(`No handler registered for ${path}`);
  return handler as RouteHandler;
}

function createResponse() {
  const response = { json: vi.fn(), status: vi.fn() };
  response.status.mockReturnValue(response);
  return response as unknown as Response & {
    json: ReturnType<typeof vi.fn>;
    status: ReturnType<typeof vi.fn>;
  };
}

const mockMetrics: DashboardMetrics = {
  mostProfitableMovie: {
    id: 1,
    title: 'Most Profitable',
    release_date: '2023-01-01',
    poster_path: '/poster1.jpg',
    roi: 500.0,
  },
  leastProfitableMovie: {
    id: 2,
    title: 'Least Profitable',
    release_date: '2023-01-02',
    poster_path: '/poster2.jpg',
    roi: -100.0,
  },
  dominantGenre: {
    name: 'Drama',
    count: 100,
  },
  topRatedGenre: {
    name: 'Animation',
    averageRating: 8.5,
  },
  topWeightedGenre: {
    name: 'Animation',
    weightedRating: 8.7,
  },
  genreCount: 20,
  movieCount: 500,
  averageRating: 7.5,
  averageDuration: 120,
  topProductionCountry: {
    name: 'United States',
    count: 200,
  },
  popularMovie: {
    id: 3,
    title: 'Most Popular',
    release_date: '2023-01-03',
    poster_path: '/poster3.jpg',
    popularity: 1000.0,
  },
  topRatedMovie: {
    id: 4,
    title: 'Top Rated',
    release_date: '2023-01-04',
    poster_path: '/poster4.jpg',
    vote_average: 9.5,
  },
};

describe('dashboard API', () => {
  beforeEach(() => {
    handlers.clear();
    registerDashboardApi(app);
    getDashboardMetricsMock.mockReset();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('GET /api/dashboard/metrics', () => {
    it('returns all dashboard metrics on success', async () => {
      // Arrange
      getDashboardMetricsMock.mockReturnValue(mockMetrics);
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(getDashboardMetricsMock).toHaveBeenCalledWith('mock-database');
      expect(response.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics,
      });
    });

    it('returns 500 and error message on database error', async () => {
      // Arrange
      getDashboardMetricsMock.mockImplementation(() => {
        throw new Error('Database error');
      });
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to fetch dashboard metrics',
      });
      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('GET /api/dashboard/metrics/most-profitable-movie', () => {
    it('returns most profitable movie', async () => {
      // Arrange
      getDashboardMetricsMock.mockReturnValue(mockMetrics);
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/most-profitable-movie')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics.mostProfitableMovie,
      });
    });

    it('returns 500 on error', async () => {
      // Arrange
      getDashboardMetricsMock.mockImplementation(() => {
        throw new Error('Database error');
      });
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/most-profitable-movie')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to fetch most profitable movie',
      });
    });
  });

  describe('GET /api/dashboard/metrics/least-profitable-movie', () => {
    it('returns least profitable movie', async () => {
      // Arrange
      getDashboardMetricsMock.mockReturnValue(mockMetrics);
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/least-profitable-movie')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics.leastProfitableMovie,
      });
    });

    it('returns 500 on error', async () => {
      // Arrange
      getDashboardMetricsMock.mockImplementation(() => {
        throw new Error('Database error');
      });
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/least-profitable-movie')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to fetch least profitable movie',
      });
    });
  });

  describe('GET /api/dashboard/metrics/dominant-genre', () => {
    it('returns dominant genre', async () => {
      // Arrange
      getDashboardMetricsMock.mockReturnValue(mockMetrics);
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/dominant-genre')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics.dominantGenre,
      });
    });

    it('returns 500 on error', async () => {
      // Arrange
      getDashboardMetricsMock.mockImplementation(() => {
        throw new Error('Database error');
      });
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/dominant-genre')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to fetch dominant genre',
      });
    });
  });

  describe('GET /api/dashboard/metrics/top-rated-genre', () => {
    it('returns top rated genre', async () => {
      // Arrange
      getDashboardMetricsMock.mockReturnValue(mockMetrics);
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/top-rated-genre')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics.topRatedGenre,
      });
    });

    it('returns 500 on error', async () => {
      // Arrange
      getDashboardMetricsMock.mockImplementation(() => {
        throw new Error('Database error');
      });
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/top-rated-genre')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to fetch top rated genre',
      });
    });
  });

  describe('GET /api/dashboard/metrics/top-weighted-genre', () => {
    it('returns top weighted genre', async () => {
      // Arrange
      getDashboardMetricsMock.mockReturnValue(mockMetrics);
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/top-weighted-genre')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics.topWeightedGenre,
      });
    });

    it('returns 500 on error', async () => {
      // Arrange
      getDashboardMetricsMock.mockImplementation(() => {
        throw new Error('Database error');
      });
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/top-weighted-genre')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to fetch top weighted genre',
      });
    });
  });

  describe('GET /api/dashboard/metrics/genres-represented', () => {
    it('returns genres represented count', async () => {
      // Arrange
      getDashboardMetricsMock.mockReturnValue(mockMetrics);
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/genres-represented')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics.genreCount,
      });
    });

    it('returns 500 on error', async () => {
      // Arrange
      getDashboardMetricsMock.mockImplementation(() => {
        throw new Error('Database error');
      });
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/genres-represented')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to fetch genres represented',
      });
    });
  });

  describe('GET /api/dashboard/metrics/movie-count', () => {
    it('returns movie count', async () => {
      // Arrange
      getDashboardMetricsMock.mockReturnValue(mockMetrics);
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/movie-count')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics.movieCount,
      });
    });

    it('returns 500 on error', async () => {
      // Arrange
      getDashboardMetricsMock.mockImplementation(() => {
        throw new Error('Database error');
      });
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/movie-count')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to fetch movie count',
      });
    });
  });

  describe('GET /api/dashboard/metrics/average-rating', () => {
    it('returns average rating', async () => {
      // Arrange
      getDashboardMetricsMock.mockReturnValue(mockMetrics);
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/average-rating')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics.averageRating,
      });
    });

    it('returns 500 on error', async () => {
      // Arrange
      getDashboardMetricsMock.mockImplementation(() => {
        throw new Error('Database error');
      });
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/average-rating')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to fetch average rating',
      });
    });
  });

  describe('GET /api/dashboard/metrics/average-duration', () => {
    it('returns average duration', async () => {
      // Arrange
      getDashboardMetricsMock.mockReturnValue(mockMetrics);
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/average-duration')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics.averageDuration,
      });
    });

    it('returns 500 on error', async () => {
      // Arrange
      getDashboardMetricsMock.mockImplementation(() => {
        throw new Error('Database error');
      });
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/average-duration')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to fetch average duration',
      });
    });
  });

  describe('GET /api/dashboard/metrics/top-production-country', () => {
    it('returns top production country', async () => {
      // Arrange
      getDashboardMetricsMock.mockReturnValue(mockMetrics);
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/top-production-country')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics.topProductionCountry,
      });
    });

    it('returns 500 on error', async () => {
      // Arrange
      getDashboardMetricsMock.mockImplementation(() => {
        throw new Error('Database error');
      });
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/top-production-country')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to fetch top production country',
      });
    });
  });

  describe('GET /api/dashboard/metrics/popular-movie', () => {
    it('returns popular movie', async () => {
      // Arrange
      getDashboardMetricsMock.mockReturnValue(mockMetrics);
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/popular-movie')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics.popularMovie,
      });
    });

    it('returns 500 on error', async () => {
      // Arrange
      getDashboardMetricsMock.mockImplementation(() => {
        throw new Error('Database error');
      });
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/popular-movie')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to fetch popular movie',
      });
    });
  });

  describe('GET /api/dashboard/metrics/top-rated-movie', () => {
    it('returns top rated movie', async () => {
      // Arrange
      getDashboardMetricsMock.mockReturnValue(mockMetrics);
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/top-rated-movie')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.json).toHaveBeenCalledWith({
        success: true,
        data: mockMetrics.topRatedMovie,
      });
    });

    it('returns 500 on error', async () => {
      // Arrange
      getDashboardMetricsMock.mockImplementation(() => {
        throw new Error('Database error');
      });
      const response = createResponse();

      // Act
      await getHandler('/api/dashboard/metrics/top-rated-movie')(
        {} as Request,
        response,
        vi.fn(),
      );

      // Assert
      expect(response.status).toHaveBeenCalledWith(500);
      expect(response.json).toHaveBeenCalledWith({
        success: false,
        error: 'Failed to fetch top rated movie',
      });
    });
  });
});
