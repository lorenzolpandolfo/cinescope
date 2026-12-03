import type { Request, Response } from 'express';
import { findMoviesByTitle, listTrendingMovies } from '../services/movie.service.js';

export async function getTrendingMovies(req: Request, res: Response): Promise<void> {
  const movies = await listTrendingMovies(req.user?._id);
  res.json({ movies });
}

export async function searchMoviesByTitle(req: Request, res: Response): Promise<void> {
  const query = res.locals.searchQuery as string;
  const movies = await findMoviesByTitle(query, req.user?._id);
  res.json({ movies });
}
