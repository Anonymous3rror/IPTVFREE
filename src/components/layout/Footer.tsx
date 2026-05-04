import { Link } from 'react-router-dom';
import { Play, Globe, MessageSquare, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-background border-t border-border mt-auto">
      <div className="container px-4 md:px-8 mx-auto h-16 flex flex-col md:flex-row items-center justify-between text-[10px] text-gray-400 uppercase tracking-widest font-semibold gap-4 py-4 md:py-0">
        <div className="flex gap-6 items-center">
          <Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
          <Link to="/disclaimer" className="hover:text-primary transition-colors">DMCA Disclaimer</Link>
        </div>
        
        <p className="text-center md:text-left">© {new Date().getFullYear()} BDIX STREAMING • ALL RIGHTS RESERVED</p>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
            <span className="whitespace-nowrap">System Status: Online</span>
          </div>
          <div className="flex items-center gap-3 border-l border-gray-100 pl-4">
            <a href="#" className="hover:text-primary transition-colors"><MessageSquare className="w-3.5 h-3.5" /></a>
            <a href="#" className="hover:text-primary transition-colors"><Globe className="w-3.5 h-3.5" /></a>
            <a href="#" className="hover:text-primary transition-colors"><Mail className="w-3.5 h-3.5" /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
