import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Menu, X, Play, Tv, Film, Grid, ShieldAlert, MoreHorizontal, Settings, ArrowLeft, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

const navLinks = [
  { name: 'Home', href: '/', icon: Play },
  { name: 'Live TV', href: '/live-tv', icon: Tv },
  { name: 'Movies', href: '/movies', icon: Film },
  { name: 'Categories', href: '/categories', icon: Grid },
  { name: 'Adult Zone', href: '/adult-zone', icon: ShieldAlert },
  { name: 'Others', href: '/others', icon: MoreHorizontal },
];

import { ThemeToggle } from '@/components/theme-toggle';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  useEffect(() => {
    // Clear search query when navigating away from search page
    if (!location.pathname.startsWith('/search')) {
      setSearchQuery('');
    } else {
      const q = new URLSearchParams(location.search).get('q');
      if (q) setSearchQuery(q);
    }
  }, [location]);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300 border-b',
        isScrolled 
          ? 'py-3 shadow-sm bg-background/80 backdrop-blur-md' 
          : 'py-5 bg-background'
      )}
    >
      <div className="container px-4 md:px-8 mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Mobile Navigation Trigger - Now on the left */}
          <Sheet>
            <SheetTrigger 
              render={(props) => (
                <Button {...props} variant="ghost" size="icon" className="lg:hidden">
                  <Menu className="h-6 w-6" />
                </Button>
              )} 
            />
            <SheetContent side="left" className="w-[80%] sm:w-[350px] bg-background">
              <div className="flex flex-col space-y-6 mt-8">
                <Link to="/" className="flex items-center space-x-2 mb-4">
                  <div className="bg-primary p-1.5 rounded-lg">
                    <Play className="h-6 w-6 text-primary-foreground fill-current" />
                  </div>
                  <span className="font-heading text-xl font-bold tracking-tight">BDIX</span>
                </Link>
                <div className="flex flex-col space-y-2">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      to={link.href}
                      className={cn(
                        'flex items-center space-x-3 px-4 py-3 rounded-xl text-base font-medium transition-colors',
                        location.pathname === link.href
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )}
                    >
                      <link.icon className="h-5 w-5" />
                      <span>{link.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </SheetContent>
          </Sheet>

          {location.pathname !== '/' && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate(-1)}
              className="mr-1"
              title="Back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}

          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center transition-transform group-hover:scale-110">
              <Play className="w-5 h-5 text-white fill-current" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight uppercase hidden sm:inline">
              BDIX <span className="text-primary">Live</span>
            </span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              className={cn(
                'text-sm font-medium transition-all relative pb-1',
                location.pathname === link.href
                  ? 'text-primary border-b-2 border-primary'
                  : 'text-foreground hover:text-primary'
              )}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          <div className="hidden sm:flex relative group">
            <form onSubmit={handleSearch} className="relative">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 transition-colors group-focus-within:text-primary" />
              <input 
                type="text" 
                placeholder="Search channels, movies..." 
                className={cn(
                  "pl-10 pr-4 py-2 text-sm border rounded-full w-48 lg:w-64",
                  "bg-muted/50 border-border text-foreground transition-all duration-300",
                  "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-background focus:w-64 lg:focus:w-80",
                  "placeholder:text-muted-foreground/60"
                )}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button 
                  type="button" 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </form>
          </div>
          
          <Button 
            render={(props) => <Link {...props} to="/admin" />}
            nativeButton={false}
            className="hidden sm:inline-flex px-4 py-2 bg-primary text-white text-xs font-semibold rounded-md shadow-[0_4px_12px_rgba(34,197,94,0.3)] hover:shadow-green-lg border-none"
          >
            Admin
          </Button>
        </div>
      </div>
    </header>
  );
}
