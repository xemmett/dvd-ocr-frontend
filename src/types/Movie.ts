export interface Movie {
  id: number;
  title: string;
  director: string;
  year: number;
  genre: string[];
  rating: number;
  poster: string;
  description: string;
  addedAt?: string;
  quantity?: number;
  isCustom?: boolean;
}

export interface ApiResponse {
  success: boolean;
  movies: Movie[];
  uploadedImage: string;
}

export interface CustomMovieData {
  title: string;
  director: string;
  year: number;
  genre: string[];
  rating: number;
  description: string;
  image?: File;
}