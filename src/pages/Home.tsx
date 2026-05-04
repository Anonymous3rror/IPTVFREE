import { Link } from 'react-router-dom';
import { Play, ArrowRight, Tv, ShieldAlert, Sparkles, Zap, Smartphone, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'motion/react';
import { RecentlyWatched } from '@/components/RecentlyWatched';

export default function Home() {
  return (
    <div className="container px-4 md:px-8 mx-auto py-8 flex flex-col gap-12">
      {/* Hero Section */}
      <section className="geometric-hero min-h-[400px] flex flex-col justify-center relative">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-gradient-to-br from-primary to-transparent opacity-10 rounded-full blur-3xl translate-x-1/4 -translate-y-1/4"></div>
        <div className="relative z-10 max-w-2xl">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight font-display"
          >
            The Future of <span className="text-primary italic">IPTV</span><br/>Aggregation.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-lg md:text-xl max-w-lg mb-10 leading-relaxed font-sans"
          >
            Browse thousands of public live TV channels and movie playlists. Zero setup, high-performance playback directly in your browser.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap gap-4"
          >
            <Button render={(props) => <Link {...props} to="/live-tv" />} nativeButton={false} className="primary-button">
              Browse Live TV
            </Button>
            <Button render={(props) => <Link {...props} to="/movies" />} nativeButton={false} variant="outline" className="secondary-button">
              Explore Movies
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Recently Watched */}
      <RecentlyWatched />

      {/* Featured Section */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold flex items-center gap-3 font-display">
            <span className="w-2 h-8 bg-primary rounded-full"></span> Featured Experience
          </h2>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" className="rounded-full border-border hover:bg-muted">
              <ArrowRight className="w-4 h-4 rotate-180" />
            </Button>
            <Button variant="outline" size="icon" className="rounded-full border-border hover:bg-muted">
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              title: 'Global Connectivity',
              desc: 'Access thousands of public streams from across the globe in one unified interface.',
              icon: Globe,
            },
            {
              title: 'High Performance',
              desc: 'Optimized HLS.js implementation ensures smooth playback with minimal buffering.',
              icon: Zap,
            },
            {
              title: 'Fully Responsive',
              desc: 'Watch on your laptop, tablet, or smartphone. Our UI adapts to every screen size.',
              icon: Smartphone,
            }
          ].map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="geometric-card flex flex-col items-center text-center p-8"
            >
              <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform">
                <feature.icon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3 font-display">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
