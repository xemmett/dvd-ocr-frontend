import React, { useState } from 'react';
import { Star, Calendar, User, Plus, Check, Trash2, Minus } from 'lucide-react';
import { Movie } from '../types/Movie';

interface MovieCardProps {
  movie: Movie;
  isInCollection?: boolean;
  onAddToCollection?: (movie: Movie) => void;
  onRemoveFromCollection?: (movieId: number) => void;
  onUpdateQuantity?: (movieId: number, quantity: number) => void;
  showActions?: boolean;
}

const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  isInCollection = false,
  onAddToCollection,
  onRemoveFromCollection,
  onUpdateQuantity,
  showActions = true
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCollection = async () => {
    if (!onAddToCollection) return;

    setIsAdding(true);
    try {
      await onAddToCollection(movie);
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveFromCollection = () => {
    if (!onRemoveFromCollection) return;
    onRemoveFromCollection(movie.id);
  };

  const handleQuantityChange = (delta: number) => {
    if (!onUpdateQuantity) return;
    const newQuantity = Math.max(1, (movie.quantity || 1) + delta);
    onUpdateQuantity(movie.id, newQuantity);
  };

  return (
    <div
      className="group relative bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative overflow-hidden rounded-t-lg">
        <img
          src={movie.poster}
          alt={movie.title}
          className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className={`
          absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300
          ${isHovered ? 'bg-opacity-20' : ''}
        `} />

        {showActions && (
          <div className={`
            absolute top-2 right-2 space-y-2 transition-all duration-300
            ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}
          `}>
            {isInCollection ? (
              <button
                onClick={handleRemoveFromCollection}
                className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                title="Remove from collection"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleAddToCollection}
                disabled={isAdding}
                className="p-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white rounded-full shadow-lg transition-all duration-200 hover:scale-110 disabled:cursor-not-allowed"
                title="Add to collection"
              >
                {isAdding ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : isInCollection ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        )}

        {/* Custom movie indicator */}
        {movie.isCustom && (
          <div className="absolute top-2 left-2">
            <span className="px-2 py-1 bg-purple-500 text-white text-xs rounded-full">
              Custom
            </span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2 line-clamp-1">
          {movie.title}
        </h3>

        <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400 mb-3">
          <div className="flex items-center space-x-1">
            <Calendar className="w-4 h-4" />
            <span>{movie.year}</span>
          </div>
          <div className="flex items-center space-x-1">
            <User className="w-4 h-4" />
            <span className="truncate">{movie.director}</span>
          </div>
        </div>

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 text-yellow-500 fill-current" />
            <span className="font-medium text-gray-900 dark:text-white">{movie.rating}</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {movie.genre.length === 0 ? (
              <span className="italic text-gray-500">No genres</span>
            ) : (
              <>
                {movie.genre.slice(0, 2).map(g => (
                  <span
                    key={g}
                    className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full"
                  >
                    {g}
                  </span>
                ))}
                {movie.genre.length > 2 && (
                  <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full">
                    +{movie.genre.length - 2}
                  </span>
                )}
              </>
            )}
          </div>
        </div>

        {/* Quantity controls for collection items */}
        {isInCollection && onUpdateQuantity && (
          <div className="flex items-center justify-between mb-3 p-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Quantity:</span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleQuantityChange(-1)}
                disabled={(movie.quantity || 1) <= 1}
                className="p-1 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed rounded transition-colors duration-200"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="font-medium text-gray-900 dark:text-white min-w-[2rem] text-center">
                {movie.quantity || 1}
              </span>
              <button
                onClick={() => handleQuantityChange(1)}
                className="p-1 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 rounded transition-colors duration-200"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
          {movie.description}
        </p>
      </div>
    </div>
  );
};

export default MovieCard;