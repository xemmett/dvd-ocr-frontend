import React from 'react';
import { Film } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

interface HeaderProps {
  collectionCount: number;
}

const Header: React.FC<HeaderProps> = ({ collectionCount }) => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
              <Film className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                DVD Catalog
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {collectionCount} movies in collection
              </p>
            </div>
          </div>
          
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};

export default Header;