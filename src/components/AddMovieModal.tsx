import React, { useState } from 'react';
import { Upload, Camera, Plus } from 'lucide-react';
import { Movie, CustomMovieData } from '../types/Movie';
import ImageUpload from './ImageUpload';
import CustomMovieForm from './CustomMovieForm';

interface AddMovieModalProps {
  onMoviesFound: (movies: Movie[]) => void;
  onCustomMovieAdd: (movieData: CustomMovieData) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const AddMovieModal: React.FC<AddMovieModalProps> = ({
  onMoviesFound,
  onCustomMovieAdd,
  isLoading,
  setIsLoading
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'custom'>('upload');

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-all duration-200 ${
            activeTab === 'upload'
              ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Upload Cover</span>
        </button>
        <button
          onClick={() => setActiveTab('custom')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-all duration-200 ${
            activeTab === 'custom'
              ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="min-h-[300px]">
        {activeTab === 'upload' ? (
          <div className="space-y-4">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Upload DVD Cover
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Upload a DVD cover image and we'll help identify the movie
              </p>
            </div>
            <ImageUpload
              onMoviesFound={onMoviesFound}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Add Custom Movie
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Manually add a movie with your own details and cover image
              </p>
            </div>
            <CustomMovieForm
              onSubmit={onCustomMovieAdd}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AddMovieModal;