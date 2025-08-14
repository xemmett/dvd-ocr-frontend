import React from 'react';
import { Movie } from '../types/Movie';
import MovieCard from './MovieCard';

interface MovieGridProps {
  movies: Movie[];
  isInCollection?: boolean;
  onAddToCollection?: (movie: Movie) => void;
  onRemoveFromCollection?: (movieId: number) => void;
  title?: string;
}

const MovieGrid: React.FC<MovieGridProps> = ({
  movies,
  isInCollection = false,
  onAddToCollection,
  onRemoveFromCollection,
  title
}) => {
  if (movies.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 dark:text-gray-600 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2h4a1 1 0 011 1v1a1 1 0 01-1 1H3a1 1 0 01-1-1V5a1 1 0 011-1h4zM6 8v11a1 1 0 001 1h10a1 1 0 001-1V8H6z" />
          </svg>
        </div>
        <p className="text-gray-500 dark:text-gray-400">No movies found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {title && (
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          {title}
        </h2>
      )}
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {movies.map((movie, index) => (
          <div
            key={movie.id}
            className="animate-fade-in-up"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <MovieCard
              movie={movie}
              isInCollection={isInCollection}
              onAddToCollection={onAddToCollection}
              onRemoveFromCollection={onRemoveFromCollection}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MovieGrid;