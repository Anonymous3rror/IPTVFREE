import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { 
  Loader2, 
  AlertCircle, 
  Maximize, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  RotateCcw,
  Settings,
  Check,
  Zap,
  PictureInPicture2,
  Radio
} from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface VideoPlayerProps {
  url: string;
  poster?: string;
  title?: string;
}

interface QualityLevel {
  id: number;
  label: string;
  height: number;
}

export function VideoPlayer({ url, poster, title }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [isIframe, setIsIframe] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [retryKey, setRetryKey] = useState(0);
  const [isLive, setIsLive] = useState(false);
  const [behindLiveEdge, setBehindLiveEdge] = useState(false);
  const [isPipAvailable, setIsPipAvailable] = useState(false);
  
  // Quality state
  const [levels, setLevels] = useState<QualityLevel[]>([]);
  const [currentLevel, setCurrentLevel] = useState<number>(-1); // -1 is Auto
  const [activeLevelLabel, setActiveLevelLabel] = useState<string>("");
  
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const formatTime = (time: number) => {
    if (isNaN(time)) return '00:00';
    const h = Math.floor(time / 3600);
    const m = Math.floor((time % 3600) / 60);
    const s = Math.floor(time % 60);
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleRetry = () => {
    setRetryKey(prev => prev + 1);
    setLoading(true);
    setError(null);
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // Check if it's a Google Drive link or similar that needs iframe
    if (url.includes('drive.google.com') || url.includes('embed')) {
      setIsIframe(true);
      setLoading(false);
      return;
    }

    setIsIframe(false);
    setLoading(true);
    setError(null);
    setAutoplayBlocked(false);

    const video = videoRef.current;
    if (!video) return;

    let hls: Hls | null = null;
    let isMounted = true;

    const playVideo = async () => {
      if (!video || !isMounted) return;
      try {
        await video.play();
        setIsPlaying(true);
        setAutoplayBlocked(false);
      } catch (e: any) {
        // If autoplay fails, try to play muted
        if (e.name === 'NotAllowedError') {
          try {
            video.muted = true;
            setIsMuted(true);
            await video.play();
            setIsPlaying(true);
            setAutoplayBlocked(false);
          } catch (mutedError) {
            console.error("Muted autoplay also failed", mutedError);
            setAutoplayBlocked(true);
            setIsPlaying(false);
          }
        } else if (e.name === 'AbortError') {
          console.log("Playback was aborted gracefully");
        } else {
          console.error("Playback failed:", e);
          setAutoplayBlocked(true);
        }
      }
    };

    const handleTimeUpdate = () => {
      if (isMounted) {
        setCurrentTime(video.currentTime);
        
        // Live edge detection
        if (hlsRef.current && hlsRef.current.liveSyncPosition !== null) {
          const delay = hlsRef.current.liveSyncPosition - video.currentTime;
          setBehindLiveEdge(delay > 5); // Consistently behind by more than 5 seconds
        }
      }
    };

    const handleDurationChange = () => {
      if (isMounted) {
        setDuration(video.duration);
      }
    };

    const handleVolumeChange = () => {
      if (isMounted) {
        setVolume(video.volume);
        setIsMuted(video.muted);
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('durationchange', handleDurationChange);
    video.addEventListener('volumechange', handleVolumeChange);

    if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 60,
        startLevel: -1, // Start with Auto
      });
      hlsRef.current = hls;
      
      hls.loadSource(url);
      hls.attachMedia(video);
      
      hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
        if (!isMounted) return;
        setLoading(false);
        setIsLive(data.levels.some(l => l.details?.live ?? false) || video.duration === Infinity);
        
        // Populate quality levels
        const availableLevels = data.levels.map((level, index) => {
          let label = `${level.height}p`;
          if (level.height >= 2160) label = '4K';
          else if (level.height >= 1440) label = '2K';
          return {
            id: index,
            height: level.height,
            label
          };
        }).sort((a, b) => b.height - a.height);
        
        setLevels(availableLevels);
        playVideo();
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
        if (!hls) return;
        const level = hls.levels[data.level];
        if (level) {
          let label = `${level.height}p`;
          if (level.height >= 2160) label = '4K';
          else if (level.height >= 1440) label = '2K';
          setActiveLevelLabel(label);
        }
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (!isMounted) return;
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              setError("Network interference detected. Reconnecting...");
              hls?.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              setError("Media decoding issue. Recovering...");
              hls?.recoverMediaError();
              break;
            default:
              setError(`System encountered an error (${data.details}).`);
              hls?.destroy();
              break;
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url;
      const handleMetadata = () => {
        if (!isMounted) return;
        setLoading(false);
        setDuration(video.duration);
        playVideo();
      };
      const handleError = (e: any) => {
        if (!isMounted) return;
        if (video.error?.code === 4 || e?.name === 'AbortError') return;
        setError("Your browser encountered an issue playing this stream.");
      };
      
      video.addEventListener('loadedmetadata', handleMetadata);
      video.addEventListener('error', handleError);

      return () => {
        video.removeEventListener('loadedmetadata', handleMetadata);
        video.removeEventListener('error', handleError);
        video.removeEventListener('timeupdate', handleTimeUpdate);
        video.removeEventListener('durationchange', handleDurationChange);
        video.removeEventListener('volumechange', handleVolumeChange);
      };
    } else {
      setError("Your secure environment requires a modern browser for this content.");
      setLoading(false);
    }

    return () => {
      isMounted = false;
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('durationchange', handleDurationChange);
      video.removeEventListener('volumechange', handleVolumeChange);
      if (hls) {
        hls.destroy();
        hlsRef.current = null;
      }
    };
  }, [url, retryKey]);

  const togglePlay = async () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        try {
          const playPromise = videoRef.current.play();
          if (playPromise !== undefined) {
            await playPromise;
            setIsPlaying(true);
            setAutoplayBlocked(false);
          }
        } catch (e: any) {
          if (e.name === 'AbortError') {
            // Ignore AbortError as it's usually harmless interruption
            console.log("Manual playback interrupted by load request");
          } else {
            console.error("Manual play failed", e);
            setAutoplayBlocked(true);
          }
        }
      }
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      if (videoRef.current.muted) {
        setIsMuted(true);
      } else {
        setIsMuted(false);
        if (volume === 0) {
          videoRef.current.volume = 0.5;
          setVolume(0.5);
        }
      }
    }
  };

  const handleVolumeSlide = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.volume = val;
      setVolume(val);
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const changeQuality = (levelId: number) => {
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelId;
      setCurrentLevel(levelId);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    
    const pipSupported = 'pictureInPictureEnabled' in document && document.pictureInPictureEnabled;
    setIsPipAvailable(pipSupported);

    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const togglePip = async () => {
    if (!videoRef.current) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await videoRef.current.requestPictureInPicture();
      }
    } catch (error) {
      console.error("Picture-in-Picture failed", error);
    }
  };

  const goLive = () => {
    if (hlsRef.current && videoRef.current && hlsRef.current.liveSyncPosition !== null) {
      videoRef.current.currentTime = hlsRef.current.liveSyncPosition;
      setBehindLiveEdge(false);
    }
  };

  if (isIframe) {
    let embedUrl = url;
    if (url.includes('drive.google.com/file/d/')) {
        embedUrl = url.replace('/view?usp=sharing', '').replace('/view', '') + '/preview';
    }

    return (
      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black ring-1 ring-white/10 shadow-2xl">
        <iframe
          src={embedUrl}
          className="absolute inset-0 w-full h-full border-0"
          allowFullScreen
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div 
        ref={containerRef}
        onMouseMove={handleMouseMove}
        className="relative group aspect-video w-full rounded-xl overflow-hidden bg-black ring-1 ring-white/10 shadow-2xl transition-all duration-500"
    >
      <video
        ref={videoRef}
        className="w-full h-full"
        poster={poster}
        playsInline
        crossOrigin="anonymous"
      />

      {/* Overlays */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-20">
          <div className="flex flex-col items-center">
            <Loader2 className="h-10 w-10 text-primary animate-spin mb-3" />
            <p className="text-white text-sm font-medium">Buffering Stream...</p>
          </div>
        </div>
      )}

      {autoplayBlocked && !isPlaying && !loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px] z-30 transition-all">
          <Button 
            onClick={togglePlay}
            size="lg"
            className="rounded-full w-20 h-20 bg-primary/90 hover:bg-primary shadow-2xl hover:scale-110 transition-transform flex items-center justify-center p-0"
          >
            <Play className="h-10 w-10 text-white fill-current translate-x-1" />
          </Button>
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/80 text-xs font-bold uppercase tracking-[0.2em] whitespace-nowrap">
            Interaction Required to Start
          </div>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-md px-6 text-center z-40">
          <div className="max-w-sm">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h3 className="text-white text-lg font-bold mb-2">Playback Error</h3>
            <p className="text-muted-foreground text-sm mb-6">{error}</p>
            <Button 
                onClick={handleRetry}
                variant="outline"
                className="gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Try Again
            </Button>
          </div>
        </div>
      )}

      {/* Custom Controls */}
      {!loading && !error && (
        <div className={cn(
          "absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/40 flex flex-col justify-between transition-opacity duration-500 z-10",
          showControls ? "opacity-100" : "opacity-0 invisible"
        )}>
          {/* Top Bar */}
          <div className="p-4 flex items-center justify-between">
            <h3 className="text-white font-medium text-lg drop-shadow-lg truncate pr-4">{title}</h3>
          </div>

          {/* Center Play Button (Visible on Pause or Blocked) */}
          {!isPlaying && !autoplayBlocked && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Button 
                onClick={togglePlay}
                variant="ghost" 
                className="rounded-full w-16 h-16 bg-white/10 hover:bg-white/20 text-white p-0"
              >
                <Play className="h-10 w-10 fill-current translate-x-1" />
              </Button>
            </div>
          )}

          {/* Bottom Bar */}
          <div className="p-4 md:p-6 space-y-4">
            {/* Progress Slider (Only for VOD/Seekable content) */}
            {duration > 0 && isFinite(duration) && duration !== Infinity && (
              <div className="flex items-center gap-3 group/slider">
                <span className="text-white text-xs font-mono tabular-nums">{formatTime(currentTime)}</span>
                <div className="relative flex-1 flex items-center h-4">
                  <input
                    type="range"
                    min={0}
                    max={duration}
                    step={0.1}
                    value={currentTime}
                    onChange={handleSeek}
                    className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-primary hover:h-1.5 transition-all"
                  />
                </div>
                <span className="text-white/60 text-xs font-mono tabular-nums">{formatTime(duration)}</span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 md:gap-4">
                <Button size="icon" variant="ghost" className="text-white hover:bg-white/10" onClick={togglePlay}>
                  {isPlaying ? <Pause className="h-6 w-6 fill-current" /> : <Play className="h-6 w-6 fill-current" />}
                </Button>

                {isLive && (
                  <div className="flex items-center pr-2 border-r border-white/10 mr-2 h-8">
                    {!behindLiveEdge ? (
                      <div className="flex items-center gap-1.5 px-3">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-pulse" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-red-500">Live</span>
                      </div>
                    ) : (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={goLive}
                        className="h-7 px-3 gap-1.5 text-[9px] uppercase font-black border-red-500/50 text-white bg-red-500/20 hover:bg-red-500/40 hover:border-red-500 transition-all rounded-full"
                      >
                        <Radio className="h-3 w-3 animate-pulse" />
                        Go Live
                      </Button>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2 group/volume">
                  <Button size="icon" variant="ghost" className="text-white hover:bg-white/10" onClick={toggleMute}>
                    {isMuted || volume === 0 ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                  </Button>
                  <div className="w-0 overflow-hidden group-hover/volume:w-24 transition-all duration-300 ease-out flex items-center">
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeSlide}
                      className="w-20 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Quality Menu */}
                {levels.length > 0 && (
                  <DropdownMenu>
                    <DropdownMenuTrigger className={cn(
                      buttonVariants({ variant: "ghost", size: "sm" }), 
                      "text-white hover:bg-white/10 h-10 gap-2 px-3"
                    )}>
                      <Settings className="h-5 w-5" />
                      <span className="text-xs font-bold uppercase hidden sm:inline">
                        {currentLevel === -1 
                          ? `Auto${activeLevelLabel ? ` (${activeLevelLabel})` : ""}` 
                          : levels.find(l => l.id === currentLevel)?.label
                        }
                      </span>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 bg-black/90 border-white/10 text-white backdrop-blur-md">
                      <DropdownMenuGroup>
                        <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-muted-foreground">Video Quality</DropdownMenuLabel>
                        <DropdownMenuSeparator className="bg-white/10" />
                        <DropdownMenuRadioGroup value={currentLevel.toString()} onValueChange={(v) => changeQuality(parseInt(v))}>
                          <DropdownMenuRadioItem value="-1" className="text-xs uppercase font-bold focus:bg-white/20 cursor-pointer">
                            <div className="flex items-center justify-between w-full">
                              <span className="flex flex-col">
                                <span>Adaptive (Auto)</span>
                                {currentLevel === -1 && activeLevelLabel && (
                                  <span className="text-[10px] text-primary opacity-80 font-normal lowercase italic mt-0.5">Currently playing {activeLevelLabel}</span>
                                )}
                              </span>
                              <Zap className="h-3 w-3 text-primary fill-current" />
                            </div>
                          </DropdownMenuRadioItem>
                          {levels.map((level) => (
                            <DropdownMenuRadioItem 
                              key={level.id} 
                              value={level.id.toString()}
                              className="text-xs uppercase font-bold focus:bg-white/20 cursor-pointer"
                            >
                              {level.label}
                            </DropdownMenuRadioItem>
                          ))}
                        </DropdownMenuRadioGroup>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}

                <Button size="icon" variant="ghost" className="text-white hover:bg-white/10" onClick={toggleFullscreen}>
                  <Maximize className={cn("h-6 w-6", isFullscreen && "rotate-180 scale-90")} />
                </Button>

                {isPipAvailable && (
                  <Button size="icon" variant="ghost" className="text-white hover:bg-white/10" onClick={togglePip}>
                    <PictureInPicture2 className="h-5 w-5" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
