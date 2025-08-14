import React, { useState, useEffect, useMemo } from 'react';
import { Film } from 'lucide-react';
import { Movie, CustomMovieData } from './types/Movie';
import Header from './components/Header';
import MovieGrid from './components/MovieGrid';
import TopFilters from './components/TopFilters';
import FloatingActionButton from './components/FloatingActionButton';
import Modal from './components/Modal';
import AddMovieModal from './components/AddMovieModal';

// Import process.env for API URL

// Define the API URL from .env or use a default
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

function App() {
  const [userMovies, setUserMovies] = useState<Movie[]>([]);
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [sortBy, setSortBy] = useState('addedAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load user movies on component mount
  useEffect(() => {
    const loadMovies = async () => {
      try {
        const response = await fetch(`${API_URL}/movies/`);
        const movies = await response.json();
        setUserMovies(movies);
      } catch (error) {
        console.error('Failed to load movies:', error);
      }
    };
    loadMovies();
  }, []);

  // Handle adding movie to collection
  const handleAddToCollection = async (movie: Movie) => {
    try {
      const movieToAdd = { ...movie, quantity: 1 };
      const response = await fetch(`${API_URL}/movies/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(movieToAdd),
      });

      if (response.ok) {
        const addedMovie = await response.json();
        setUserMovies(prev => [...prev, addedMovie]);

        // Remove just the one we added from the search results:
        setSearchResults(prev =>
          prev.filter(result => result.id !== movie.id)
        );

        setIsModalOpen(false);
      }
    } catch (error) {
      console.error('Failed to add movie:', error);
    }
  };


  // Handle adding custom movie
  const handleCustomMovieAdd = async (movieData: CustomMovieData) => {
    setIsLoading(true);
    try {
      let posterUrl = 'https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?auto=compress&cs=tinysrgb&w=400';

      // If image is provided, upload it
      if (movieData.image) {
        const formData = new FormData();
        formData.append('image', movieData.image);

        const uploadResponse = await fetch(`${API_URL}/upload-custom-image`, {
          method: 'POST',
          body: formData,
        });

        if (uploadResponse.ok) {
          const uploadData = await uploadResponse.json();
          posterUrl = `${API_URL}${uploadData.imageUrl}`;
        }
      }

      const customMovie: Movie = {
        id: Date.now(), // Temporary ID
        title: movieData.title,
        director: movieData.director,
        year: movieData.year,
        genre: movieData.genre,
        rating: movieData.rating,
        poster: posterUrl,
        description: movieData.description,
        quantity: 1,
        isCustom: true
      };

      await handleAddToCollection(customMovie);
    } catch (error) {
      console.error('Failed to add custom movie:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle removing movie from collection
  const handleRemoveFromCollection = async (movieId: number) => {
    try {
      const response = await fetch(`${API_URL}/movies/${movieId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setUserMovies(prev => prev.filter(movie => movie.id !== movieId));
      }
    } catch (error) {
      console.error('Failed to remove movie:', error);
    }
  };

  // Handle quantity update
  const handleUpdateQuantity = async (movieId: number, quantity: number) => {
    try {
      const response = await fetch(`${API_URL}/movies/${movieId}/quantity`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ quantity }),
      });

      if (response.ok) {
        setUserMovies(prev =>
          prev.map(movie =>
            movie.id === movieId ? { ...movie, quantity } : movie
          )
        );
      }
    } catch (error) {
      console.error('Failed to update quantity:', error);
    }
  };

  // Get all unique genres
  const allGenres = useMemo(() => {
    const genres = new Set<string>();
    userMovies.forEach(movie => {
      movie.genre.forEach(g => genres.add(g));
    });
    return Array.from(genres).sort();
  }, [userMovies]);

  // Filter and sort movies
  const filteredMovies = useMemo(() => {
    let filtered = userMovies.filter(movie => {
      const matchesSearch = movie.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        movie.director.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGenre = !selectedGenre || movie.genre.includes(selectedGenre);
      return matchesSearch && matchesGenre;
    });

    // Sort movies
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'year':
          comparison = a.year - b.year;
          break;
        case 'rating':
          comparison = a.rating - b.rating;
          break;
        case 'director':
          comparison = a.director.localeCompare(b.director);
          break;
        case 'addedAt':
          comparison = new Date(a.addedAt || '').getTime() - new Date(b.addedAt || '').getTime();
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [userMovies, searchTerm, selectedGenre, sortBy, sortOrder]);

  // Calculate total quantity
  const totalMovieCount = useMemo(() => {
    return userMovies.reduce((total, movie) => total + (movie.quantity || 1), 0);
  }, [userMovies]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <Header collectionCount={totalMovieCount} />

      {/* Top Filters */}
      {userMovies.length > 0 && (
        <TopFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedGenre={selectedGenre}
          setSelectedGenre={setSelectedGenre}
          genres={allGenres}
          totalMovies={filteredMovies.length}
        />
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Results */}
        {searchResults.length > 0 && (
          <section className="mb-8">
            <MovieGrid
              movies={searchResults}
              title="Found Movies - Add to Collection"
              onAddToCollection={handleAddToCollection}
              isInCollection={false}
            />
          </section>
        )}

        {/* Collection Section */}
        {userMovies.length > 0 ? (
          <section>
            <MovieGrid
              movies={filteredMovies}
              title="Your Collection"
              isInCollection={true}
              onRemoveFromCollection={handleRemoveFromCollection}
              onUpdateQuantity={handleUpdateQuantity}
            />
          </section>
        ) : (
          /* Empty State */
          <section className="text-center py-16">
            <div className="text-gray-400 dark:text-gray-600 mb-6">
              <Film className="w-24 h-24 mx-auto" />
            </div>
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Start Your DVD Collection
            </h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto mb-8">
              Click the + button below to add movies to your collection. Upload DVD covers for automatic recognition or add custom movies manually.
            </p>
          </section>
        )}
      </main>

      {/* Floating Action Button */}
      <FloatingActionButton onClick={() => setIsModalOpen(true)} />

      {/* Add Movie Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Movies"
        size="lg"
      >
        <AddMovieModal
          onMoviesFound={(movies) => {
            setSearchResults(movies);
            setIsModalOpen(false);
          }}
          onCustomMovieAdd={handleCustomMovieAdd}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
        />
      </Modal>
    </div>
  );
}

export default App;