import mongoose, { type Types } from 'mongoose';
import { MovieModel } from '../models/movie.model.js';
import { AppError } from '../utils/AppError.js';
import { isDuplicateKeyError } from '../utils/duplicateKey.js';
import { toLibraryMovieDto, type LibraryMovieDto } from '../utils/mappers.js';
import { fetchMovieDetails } from './tmdb.service.js';

export type AddLibraryMovieInput = {
  tmdbId: number;
};

export async function findUserLibraryTmdbIds(
  userId: Types.ObjectId | string | undefined,
  tmdbIds: number[],
): Promise<Set<number>> {
  if (!userId || tmdbIds.length === 0) {
    return new Set();
  }

  const movies = await MovieModel.find({ userId, tmdbId: { $in: tmdbIds } })
    .select('tmdbId')
    .lean();

  return new Set(movies.map((movie) => movie.tmdbId));
}

export async function listUserLibrary(userId: Types.ObjectId | string): Promise<LibraryMovieDto[]> {
  const movies = await MovieModel.find({ userId }).sort({ createdAt: -1 });
  return movies.map(toLibraryMovieDto);
}

export async function addMovieToLibrary(
  userId: Types.ObjectId | string,
  { tmdbId }: AddLibraryMovieInput,
): Promise<LibraryMovieDto> {
  const existingMovie = await MovieModel.exists({ userId, tmdbId });

  if (existingMovie) {
    throw new AppError(409, 'Movie already in library');
  }

  const details = await fetchMovieDetails(tmdbId);
  const title = details.title?.trim();

  if (!title) {
    throw new AppError(404, 'Movie not found on TMDB');
  }

  const posterPath =
    typeof details.poster_path === 'string' && details.poster_path.trim().length > 0
      ? details.poster_path.trim()
      : null;

  try {
    const movie = await MovieModel.create({
      userId,
      tmdbId: details.id,
      title,
      overview: details.overview?.trim() ?? '',
      posterPath,
      releaseDate: details.release_date?.trim() ?? '',
      rating: Math.min(10, Math.max(0, details.vote_average ?? 0)),
    });

    return toLibraryMovieDto(movie);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError(409, 'Movie already in library');
    }

    throw error;
  }
}

export async function removeMovieFromLibrary(
  userId: Types.ObjectId | string,
  movieId: string,
): Promise<void> {
  if (!mongoose.isValidObjectId(movieId)) {
    throw new AppError(400, 'Invalid movie id');
  }

  const movie = await MovieModel.findOneAndDelete({ _id: movieId, userId });

  if (!movie) {
    throw new AppError(404, 'Movie not found');
  }
}
