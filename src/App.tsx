/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/layout/Layout';

// Pages
import Home from './pages/Home';
import LiveTv from './pages/LiveTv';
import Movies from './pages/Movies';
import Categories from './pages/Categories';
import AdultZone from './pages/AdultZone';
import Others from './pages/Others';
import Watch from './pages/Watch';
import Admin from './pages/Admin';
import GlobalSearch from './pages/Search';
import InfoPage from './pages/InfoPage';
import NotFound from './pages/NotFound';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

import { ThemeProvider } from './components/theme-provider';

export default function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="bdix-theme">
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/live-tv" element={<LiveTv />} />
              <Route path="/movies" element={<Movies />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/adult-zone" element={<AdultZone />} />
              <Route path="/others" element={<Others />} />
              <Route path="/watch/:type/:id" element={<Watch />} />
              <Route path="/search" element={<GlobalSearch />} />
              <Route path="/admin" element={<Admin />} />
              
              {/* Info Pages */}
              <Route path="/about" element={<InfoPage type="about" />} />
              <Route path="/contact" element={<InfoPage type="contact" />} />
              <Route path="/privacy" element={<InfoPage type="privacy" />} />
              <Route path="/terms" element={<InfoPage type="terms" />} />
              <Route path="/disclaimer" element={<InfoPage type="disclaimer" />} />
              
              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

