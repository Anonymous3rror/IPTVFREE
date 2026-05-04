import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import axios from 'axios';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock API Endpoints
  // In a real Cloudflare D1 scenario, these would interact with the database.
  let mockSettings = {
    repositories: [
      {
        id: 'tv-resources',
        title: 'Live TV Resources',
        description: 'Standard M3U playlist URLs for TV channels.',
        type: 'simple',
        categoryType: 'tv',
        items: ['https://iptv-org.github.io/iptv/index.m3u'],
        iconType: 'tv'
      },
      {
        id: 'movie-collections',
        title: 'Cinema Collections',
        description: 'Playlist URLs specifically containing on-demand movies.',
        type: 'simple',
        categoryType: 'movie',
        items: [],
        iconType: 'film'
      },
      {
        id: 'adult-zone',
        title: 'Adult Zone Repositories',
        description: 'Categorized adult content playlists.',
        type: 'named',
        categoryType: 'adult',
        items: [],
        iconType: 'adult'
      },
      {
        id: 'alternative-streams',
        title: 'Alternative Streams',
        description: "Generic playlists for the 'Others' category.",
        type: 'named',
        categoryType: 'others',
        items: [],
        iconType: 'other'
      }
    ],
    adminPassword: 'admin',
  };

  // CORS Proxy
  app.get('/api/proxy', async (req, res) => {
    const targetUrl = req.query.url as string;
    if (!targetUrl) return res.status(400).send('URL is required');

    try {
      const response = await axios.get(targetUrl, {
        responseType: 'arraybuffer',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        },
        timeout: 10000
      });

      const contentType = response.headers['content-type'];
      if (contentType) {
        res.set('Content-Type', String(contentType));
      }
      res.send(response.data);
    } catch (error: any) {
      console.error('Proxy error:', error.message);
      res.status(500).send('Failed to fetch resource');
    }
  });

  // CORS and OPTIONS handling
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  app.get('/api/settings', (req, res) => {
    res.json(mockSettings);
  });

  app.post('/api/settings', (req, res) => {
    // Basic auth check would happen here
    mockSettings = { ...mockSettings, ...req.body };
    res.json({ success: true, settings: mockSettings });
  });

  app.post('/api/auth/login', (req, res) => {
    const { password } = req.body;
    if (password === mockSettings.adminPassword) {
      res.json({ success: true, token: 'mock-jwt-token', expiresAt: Date.now() + 8 * 60 * 60 * 1000 });
    } else {
      res.status(401).json({ success: false, message: 'Invalid password' });
    }
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
