import { BookOpen, Mail, ShieldCheck, FileText, AlertCircle } from 'lucide-react';

interface InfoPageProps {
  type: 'about' | 'contact' | 'privacy' | 'terms' | 'disclaimer';
}

export default function InfoPage({ type }: InfoPageProps) {
  const content = {
    about: {
      title: 'About BDIX Live TV',
      icon: <BookOpen className="h-8 w-8" />,
      text: 'BDIX Live TV Streaming is a dedicated IPTV aggregator designed to provide users with a clean, modern, and efficient way to explore public television streams from across the globe. We believe in open access to information and entertainment through public sources.',
    },
    contact: {
      title: 'Contact Us',
      icon: <Mail className="h-8 w-8" />,
      text: 'Have questions or suggestions? Reach out to our team at support@bdix-stream.live. We typically respond within 24-48 hours. Your feedback helps us improve the platform for everyone.',
    },
    privacy: {
      title: 'Privacy Policy',
      icon: <ShieldCheck className="h-8 w-8" />,
      text: 'We respect your privacy. BDIX Live TV does not track your viewing habits. All configuration data is stored locally in your browser unless you use our enterprise API. We do not sell or share personal information.',
    },
    terms: {
      title: 'Terms of Service',
      icon: <FileText className="h-8 w-8" />,
      text: 'By using this platform, you agree that BDIX is merely a tool for viewing public content. Users are responsible for ensuring that the playlists they use comply with local laws and regulations.',
    },
    disclaimer: {
      title: 'Copyright Disclaimer',
      icon: <AlertCircle className="h-8 w-8" />,
      text: 'BDIX does not host any content. All streams provided are sourced from publicly available M3U playlists on the internet. We do not control the uptime or content of these external streams.',
    },
  }[type];

  return (
    <div className="container px-4 md:px-8 mx-auto py-20 max-w-4xl">
      <div className="flex flex-col items-center text-center space-y-8">
        <div className="p-4 bg-primary/10 rounded-3xl text-primary">
          {content.icon}
        </div>
        <h1 className="font-heading text-4xl md:text-5xl font-extrabold tracking-tight">{content.title}</h1>
        <div className="bg-card border border-border p-8 md:p-12 rounded-[40px] shadow-sm italic text-lg leading-relaxed text-muted-foreground">
          "{content.text}"
        </div>
      </div>
    </div>
  );
}
