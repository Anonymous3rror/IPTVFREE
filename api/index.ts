import express from 'express';
import axios from 'axios';
import cors from 'cors';

const app = express();

app.use(express.json());
app.use(cors());

// Mock Data (Shared State for demo purposes)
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

// API Endpoints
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

app.get('/api/settings', (req, res) => {
  res.json(mockSettings);
});

app.post('/api/settings', (req, res) => {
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

export default app;
