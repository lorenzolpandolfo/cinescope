import type { Request, Response } from 'express';
import {
  addMovieToLibrary,
  listUserLibrary,
  removeMovieFromLibrary,
  type AddLibraryMovieInput,
} from '../services/library.service.js';

export async function listLibrary(req: Request, res: Response): Promise<void> {
  const movies = await listUserLibrary(req.user!._id);
  res.json({ movies });
}

export async function addToLibrary(req: Request, res: Response): Promise<void> {
  const movie = await addMovieToLibrary(req.user!._id, req.body as AddLibraryMovieInput);
  res.status(201).json({ movie });
}

export async function removeFromLibrary(req: Request, res: Response): Promise<void> {
  const movieId = typeof req.params.id === 'string' ? req.params.id : '';
  await removeMovieFromLibrary(req.user!._id, movieId);
  res.status(204).send();
}
