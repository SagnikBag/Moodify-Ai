import { useEffect, useRef, useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { AppShellContext } from "../../context/AppShellContext.js";

const formatTime = (sec) => {
  if (!sec || Number.isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
};

const moodBadgeStyles = {
  happy: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  sad: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  angry: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  neutral: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  relaxed: "bg-teal-500/15 text-teal-300 border-teal-500/30",
};

const MainLayout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Persistent audio player state
  const [queue, setQueue] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);

  const audioRef = useRef(null);

  const playSong = (song, songList = []) => {
    if (!song) return;
    if (songList.length > 0) {
      setQueue(songList);
    }
    if (currentSong?._id === song._id && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
      return;
    }
    setCurrentSong(song);
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    if (!audioRef.current || !currentSong) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const playNext = () => {
    if (!currentSong || queue.length === 0) return;
    const idx = queue.findIndex((s) => s._id === currentSong._id);
    const nextSong = queue[(idx + 1) % queue.length];
    if (nextSong) {
      setCurrentSong(nextSong);
      setCurrentTime(0);
      setIsPlaying(true);
    }
  };

  const playPrev = () => {
    if (!currentSong || queue.length === 0) return;
    const idx = queue.findIndex((s) => s._id === currentSong._id);
    const prevSong = queue[(idx - 1 + queue.length) % queue.length];
    if (prevSong) {
      setCurrentSong(prevSong);
      setCurrentTime(0);
      setIsPlaying(true);
    }
  };

  const stopPlayer = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setCurrentSong(null);
    setIsPlaying(false);
    setCurrentTime(0);
  };

  useEffect(() => {
    if (!audioRef.current || !currentSong?.audioUrl) return;
    audioRef.current.play().then(
      () => setIsPlaying(true),
      () => setIsPlaying(false)
    );
  }, [currentSong]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
    }
  }, [volume, muted]);

  const handleSeek = (e) => {
    const time = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
    setCurrentTime(time);
  };

  const moodKey = (currentSong?.finalMood || currentSong?.suggestedMood || "neutral").toLowerCase();

  return (
    <AppShellContext.Provider
      value={{
        searchQuery,
        setSearchQuery,
        currentSong,
        isPlaying,
        playSong,
        togglePlay,
        playNext,
        playPrev,
        stopPlayer,
      }}
    >
      <div className="relative flex min-h-screen w-full bg-[#07070c] text-zinc-100">
        {/* Ambient background glow */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div className="absolute -top-40 -left-32 w-96 h-96 rounded-full bg-violet-600/10 blur-[120px]" />
          <div className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-fuchsia-600/10 blur-[130px]" />
        </div>

        <Sidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
          currentSong={currentSong}
        />

        <div className="relative z-10 flex-1 flex flex-col min-w-0">
          <Navbar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onMenuClick={() => setMobileOpen(true)}
          />

          <main
            className={`flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto ${
              currentSong ? "pb-32" : "pb-10"
            }`}
          >
            {children}
          </main>
        </div>

        {/* Hidden Audio Element */}
        <audio
          ref={audioRef}
          src={currentSong?.audioUrl || undefined}
          onTimeUpdate={() =>
            setCurrentTime(audioRef.current?.currentTime || 0)
          }
          onLoadedMetadata={() =>
            setDuration(audioRef.current?.duration || currentSong?.duration || 0)
          }
          onEnded={playNext}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />

        {/* Persistent Floating Mini Player */}
        {currentSong && (
          <div className="fixed bottom-4 left-4 right-4 lg:left-[17rem] z-40 animate-fade-up">
            <div className="max-w-5xl mx-auto rounded-2xl bg-[#11111b]/95 backdrop-blur-2xl border border-white/10 shadow-2xl shadow-black/70 px-4 py-3 flex flex-col sm:flex-row items-center gap-3 sm:gap-5">
              {/* Track Info */}
              <div className="flex items-center gap-3 w-full sm:w-64 shrink-0 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center shrink-0 shadow-md shadow-violet-500/25">
                  {isPlaying ? (
                    <div className="flex items-end gap-0.5 h-4">
                      <span className="w-1 h-full bg-white rounded-full animate-eq-1" />
                      <span className="w-1 h-full bg-white rounded-full animate-eq-2" />
                      <span className="w-1 h-full bg-white rounded-full animate-eq-3" />
                      <span className="w-1 h-full bg-white rounded-full animate-eq-4" />
                    </div>
                  ) : (
                    <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 18V5l12-2v13" />
                      <circle cx="6" cy="18" r="3" />
                      <circle cx="18" cy="16" r="3" />
                    </svg>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white truncate">
                    {currentSong.title}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-xs text-zinc-400 truncate">
                      {currentSong.artist || "Unknown Artist"}
                    </p>
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-semibold capitalize rounded-md border ${
                        moodBadgeStyles[moodKey] || moodBadgeStyles.neutral
                      }`}
                    >
                      {moodKey}
                    </span>
                  </div>
                </div>
              </div>

              {/* Playback & Seek */}
              <div className="flex-1 w-full flex flex-col gap-1.5">
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={playPrev}
                    disabled={queue.length <= 1}
                    aria-label="Previous track"
                    className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 transition"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? "Pause" : "Play"}
                    className="w-9 h-9 rounded-full bg-white text-zinc-950 hover:scale-105 active:scale-95 flex items-center justify-center transition shadow-md"
                  >
                    {isPlaying ? (
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="6" y="4" width="4" height="16" rx="1" />
                        <rect x="14" y="4" width="4" height="16" rx="1" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="6 4 20 12 6 20 6 4" />
                      </svg>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={playNext}
                    disabled={queue.length <= 1}
                    aria-label="Next track"
                    className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 transition"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                    </svg>
                  </button>
                </div>

                <div className="flex items-center gap-2.5 text-[11px] text-zinc-400">
                  <span className="w-8 text-right tabular-nums">
                    {formatTime(currentTime)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={duration || 100}
                    value={Math.min(currentTime, duration || 100)}
                    onChange={handleSeek}
                    className="moodify-slider flex-1"
                  />
                  <span className="w-8 tabular-nums">
                    {formatTime(duration)}
                  </span>
                </div>
              </div>

              {/* Volume & Close */}
              <div className="hidden md:flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="p-1.5 text-zinc-400 hover:text-white transition"
                >
                  {muted || volume === 0 ? (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <line x1="23" y1="9" x2="17" y2="15" />
                      <line x1="17" y1="9" x2="23" y2="15" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    </svg>
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => {
                    setMuted(false);
                    setVolume(Number(e.target.value));
                  }}
                  className="moodify-slider w-20"
                />
                <button
                  type="button"
                  onClick={stopPlayer}
                  aria-label="Close player"
                  className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/10 transition ml-1"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShellContext.Provider>
  );
};

export default MainLayout;
