import express from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';

// point this at your real FastAPI URL (e.g. https://api.yoursite.com/upload-image)
const PROD_API_URL = process.env.PRODUCTION_API_URL || 'http://localhost:8000/process-image';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'server/uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Mock movie database
let userMovies = [];
let nextId = 1;

// Mock external API response for movie recognition
const mockMovieResults = [
  {
    "id": 0,
    "title": "Band of Brothers",
    "year": 2001,
    "kind": "tv mini series",
    "rating": 0,
    "votes": 0,
    "genre": [
      "Unknown"
    ],
    "director": "Unknown",
    "cast": [],
    "plot": "The story of Easy Company of the U.S. Army 101st Airborne Division and their mission in World War II Europe, from Operation Overlord to V-J Day.",
    "runtime": 0,
    "languages": [],
    "countries": [],
    "cover_url": "/images/placeholder.png"
  },
  {
    "id": 1,
    "title": "The Fire Rises: The Creation and Impact of the Dark Knight Trilogy",
    "year": 2013,
    "kind": "video movie",
    "rating": 0,
    "votes": 0,
    "genre": [
      "Unknown"
    ],
    "director": "Unknown",
    "cast": [],
    "plot": "Presents behind the scenes footage and discuses how the Dark Knight Trilogy affected movie making.",
    "runtime": 0,
    "languages": [],
    "countries": [],
    "cover_url": "/images/placeholder.png"
  },
  {
    "id": 2,
    "title": "Planet Earth",
    "year": 2006,
    "kind": "tv mini series",
    "rating": 0,
    "votes": 0,
    "genre": [
      "Unknown"
    ],
    "director": "Unknown",
    "cast": [],
    "plot": "A documentary series on the wildlife found on Earth. Each episode covers a different habitat: deserts, mountains, deep oceans, shallow seas, forests, caves, polar regions, fresh water, plains and jungles. Narrated by David Attenborough.",
    "runtime": 0,
    "languages": [],
    "countries": [],
    "cover_url": "/images/placeholder.png"
  }
];

// Routes
app.post('/api/upload-image', upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image uploaded' });
  }

  try {
    // build a multipart/form-data payload
    const form = new FormData();
    form.append('file', fs.createReadStream(req.file.path), req.file.originalname);

    // forward to FastAPI
    const apiResponse = await axios.post(PROD_API_URL, form, {
      headers: {
        ...form.getHeaders(),
      },
      // optional: adjust timeout if your FastAPI takes a while
      timeout: 50000,
    });

    // stream the FastAPI response right back
    console.log('FastAPI response:', apiResponse.data);
    res.status(apiResponse.status).json({
      success: true,
      movies: apiResponse.data.movies,
      uploadedImage: `/uploads/${req.file.filename}`
    });
  } catch (err) {
    console.error('Proxy error:', err.message || err);
    // if FastAPI gave us a JSON error, forward it; otherwise send generic 500
    if (err.response && err.response.data) {
      res.status(err.response.status || 500).json(err.response.data);
    } else {
      res.status(500).json({ error: 'Failed to proxy image upload' });
    }
  }
});

app.post('/mock/api/upload-image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    // Simulate API processing time
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Return random subset of mock results
    const shuffled = mockMovieResults.sort(() => 0.5 - Math.random());
    const results = shuffled.slice(0, Math.floor(Math.random() * 3) + 2);

    res.json({
      success: true,
      movies: results,
      uploadedImage: `/uploads/${req.file.filename}`
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process image' });
  }
});

// Upload custom movie image
app.post('/api/upload-custom-image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded' });
    }

    res.json({
      success: true,
      imageUrl: `/uploads/${req.file.filename}`
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

// Get all user movies
app.get('/api/movies', (req, res) => {
  res.json(userMovies);
});

// Add movie to collection
app.post('/api/movies', (req, res) => {
  const movie = {
    ...req.body,
    id: nextId++,
    addedAt: new Date().toISOString(),
    quantity: req.body.quantity || 1
  };
  userMovies.push(movie);
  res.json(movie);
});

// Update movie quantity
app.put('/api/movies/:id/quantity', (req, res) => {
  const id = parseInt(req.params.id);
  const { quantity } = req.body;

  const movieIndex = userMovies.findIndex(movie => movie.id === id);
  if (movieIndex !== -1) {
    userMovies[movieIndex].quantity = quantity;
    res.json(userMovies[movieIndex]);
  } else {
    res.status(404).json({ error: 'Movie not found' });
  }
});

// Delete movie from collection
app.delete('/api/movies/:id', (req, res) => {
  const id = parseInt(req.params.id);
  userMovies = userMovies.filter(movie => movie.id !== id);
  res.json({ success: true });
});

// Create uploads directory if it doesn't exist
if (!fs.existsSync('server/uploads')) {
  fs.mkdirSync('server/uploads', { recursive: true });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});