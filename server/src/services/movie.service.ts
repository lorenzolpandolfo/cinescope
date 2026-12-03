import type { Types } from 'mongoose';
import { toMovieDto, type MovieDto } from '../utils/mappers.js';
import { findUserLibraryTmdbIds } from './library.service.js';
import { fetchTrendingMovies, searchMovies, type TmdbMovie } from './tmdb.service.js';

async function attachLibraryStatus(
  movies: TmdbMovie[],
  userId?: Types.ObjectId | string,
): Promise<MovieDto[]> {
  const libraryIds = await findUserLibraryTmdbIds(
    userId,
    movies.map((movie) => movie.id),
  );

  return movies.map((movie) => toMovieDto(movie, libraryIds.has(movie.id)));
}

export async function listTrendingMovies(userId?: Types.ObjectId | string): Promise<MovieDto[]> {
  const movies = await fetchTrendingMovies();
  return attachLibraryStatus(movies, userId);
}

export async function findMoviesByTitle(
  query: string,
  userId?: Types.ObjectId | string,
): Promise<MovieDto[]> {
  const movies = await searchMovies(query);
  return attachLibraryStatus(movies, userId);
}
