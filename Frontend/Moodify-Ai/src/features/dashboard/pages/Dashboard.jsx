import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../authentication/hooks/useAuth.js";
import { getAllSongs } from "../../Music/services/music.api.js";
import { useAppShell } from "../../../context/AppShellContext.js";

const MOOD_META = {
  happy: {
    label: "Happy",
    emoji: "😊",
    bar: "bg-emerald-400",
    pill: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    glow: "from-emerald-500/20 to-teal-500/5",
  },
  sad: {
    label: "Sad",
    emoji: "😢",
    bar: "bg-sky-400",
    pill: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    glow: "from-sky-500/20 to-indigo-500/5",
  },
  angry: {
    label: "Angry",
    emoji: "😠",
    bar: "bg-rose-400",
    pill: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    glow: "from-rose-500/20 to-orange-500/5",
  },
  neutral: {
    label: "Neutral",
    emoji: "😐",
    bar: "bg-violet-400",
    pill: "bg-violet-500/15 text-violet-300 border-violet-500/30",
    glow: "from-violet-500/20 to-fuchsia-500/5",
  },
};

const formatDuration = (sec) => {
  if (!sec || Number.isNaN(sec)) return "--:--";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
};

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { currentSong, isPlaying, playSong } = useAppShell();

  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMood, setSelectedMood] = useState("all");

  useEffect(() => {
    let active = true;
    const fetchSongs = async () => {
      try {
        const res = await getAllSongs();
        if (active) {
          setSongs(res.songs || []);
        }
      } catch (err) {
        console.error("Dashboard failed to fetch songs:", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchSongs();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const counts = { happy: 0, sad: 0, angry: 0, neutral: 0 };
    let tempoSum = 0;
    let tempoCount = 0;
    let totalDuration = 0;

    songs.forEach((song) => {
      const m = (song.finalMood || song.suggestedMood || "neutral").toLowerCase();
      if (counts[m] !== undefined) counts[m] += 1;
      else counts.neutral += 1;

      if (song.audioFeatures?.tempo) {
        tempoSum += song.audioFeatures.tempo;
        tempoCount += 1;
      }
      if (song.duration) {
        totalDuration += song.duration;
      }
    });

    const topMoodEntry = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    const topMood = songs.length > 0 ? topMoodEntry[0] : "neutral";
    const avgTempo = tempoCount > 0 ? Math.round(tempoSum / tempoCount) : 0;

    return { counts, topMood, avgTempo, totalDuration };
  }, [songs]);

  const filteredSongs = useMemo(() => {
    if (selectedMood === "all") return songs.slice(0, 6);
    return songs
      .filter(
        (s) =>
          (s.finalMood || s.suggestedMood || "neutral").toLowerCase() ===
          selectedMood
      )
      .slice(0, 6);
  }, [songs, selectedMood]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  }, []);

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600/25 via-[#121220] to-fuchsia-600/15 border border-white/10 p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 w-64 h-64 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/[0.07] text-violet-200 border border-white/10 mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Emotion-Aware Audio Workspace
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {greeting}, {user?.username || "Creator"}
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 mt-2.5 leading-relaxed">
              Let facial expression AI curate your soundtrack, or upload new tracks
              for automatic tempo, energy, and mood classification.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/mood-detection")}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 shadow-lg shadow-violet-600/25 transition active:scale-[0.98]"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                <line x1="9" y1="9" x2="9.01" y2="9" />
                <line x1="15" y1="9" x2="15.01" y2="9" />
              </svg>
              Detect My Mood
            </button>

            <button
              type="button"
              onClick={() => navigate("/upload")}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-zinc-100 bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 transition active:scale-[0.98]"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Upload Track
            </button>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#0e0e17] border border-white/[0.07] p-5 hover:border-white/15 transition">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Total Tracks
          </p>
          <p className="text-3xl font-bold text-white mt-2 tabular-nums">
            {loading ? "—" : songs.length}
          </p>
          <p className="text-xs text-zinc-500 mt-1">In your personal vault</p>
        </div>

        <div className="rounded-2xl bg-[#0e0e17] border border-white/[0.07] p-5 hover:border-white/15 transition">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Dominant Mood
          </p>
          <p className="text-2xl font-bold text-white mt-2 flex items-center gap-2">
            <span>{MOOD_META[stats.topMood]?.emoji}</span>
            <span>{loading ? "—" : MOOD_META[stats.topMood]?.label}</span>
          </p>
          <p className="text-xs text-zinc-500 mt-1">Most represented vibe</p>
        </div>

        <div className="rounded-2xl bg-[#0e0e17] border border-white/[0.07] p-5 hover:border-white/15 transition">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Average Tempo
          </p>
          <p className="text-3xl font-bold text-white mt-2 tabular-nums">
            {loading ? "—" : stats.avgTempo || "—"}
            {stats.avgTempo > 0 && (
              <span className="text-sm font-medium text-zinc-400 ml-1.5">BPM</span>
            )}
          </p>
          <p className="text-xs text-zinc-500 mt-1">Analyzed by AI audio engine</p>
        </div>

        <div className="rounded-2xl bg-[#0e0e17] border border-white/[0.07] p-5 hover:border-white/15 transition">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Library Runtime
          </p>
          <p className="text-3xl font-bold text-white mt-2 tabular-nums">
            {loading ? "—" : formatDuration(stats.totalDuration)}
          </p>
          <p className="text-xs text-zinc-500 mt-1">Combined audio duration</p>
        </div>
      </section>

      {/* Main Content Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Mood Distribution */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0e0e17] border border-white/[0.07] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-white">Mood Distribution</h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Click a mood to preview matching songs
              </p>
            </div>
            {selectedMood !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedMood("all")}
                className="text-xs text-violet-400 hover:text-violet-300 font-medium"
              >
                Show All
              </button>
            )}
          </div>

          <div className="space-y-4">
            {Object.entries(MOOD_META).map(([key, meta]) => {
              const count = stats.counts[key] || 0;
              const pct = songs.length ? Math.round((count / songs.length) * 100) : 0;
              const isSelected = selectedMood === key;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() =>
                    setSelectedMood((prev) => (prev === key ? "all" : key))
                  }
                  className={`w-full text-left p-3 rounded-xl border transition ${
                    isSelected
                      ? "bg-white/[0.07] border-violet-500/50"
                      : "bg-white/[0.02] border-white/[0.05] hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="font-medium text-zinc-200 flex items-center gap-2">
                      <span>{meta.emoji}</span>
                      <span>{meta.label}</span>
                    </span>
                    <span className="text-xs text-zinc-400 tabular-nums">
                      {count} {count === 1 ? "track" : "tracks"} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${meta.bar} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent / Quick Play Tracks */}
        <div className="lg:col-span-7 rounded-2xl bg-[#0e0e17] border border-white/[0.07] p-6 flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-white">
                {selectedMood === "all"
                  ? "Recent Tracks"
                  : `${MOOD_META[selectedMood]?.label} Tracks`}
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Instant playback in the studio player
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/music")}
              className="text-xs font-semibold text-violet-400 hover:text-violet-300 transition"
            >
              View Library →
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-16 rounded-xl bg-white/[0.04] animate-pulse"
                />
              ))}
            </div>
          ) : filteredSongs.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 rounded-2xl border border-dashed border-white/10">
              <p className="text-sm font-medium text-zinc-300">
                {songs.length === 0
                  ? "Your library is empty"
                  : `No ${selectedMood} tracks yet`}
              </p>
              <p className="text-xs text-zinc-500 mt-1 max-w-xs">
                Upload audio tracks so Moodify AI can analyze their mood and play
                them back on cue.
              </p>
              <button
                type="button"
                onClick={() => navigate("/upload")}
                className="mt-4 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white transition"
              >
                Upload Your First Song
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredSongs.map((song) => {
                const moodKey = (
                  song.finalMood ||
                  song.suggestedMood ||
                  "neutral"
                ).toLowerCase();
                const meta = MOOD_META[moodKey] || MOOD_META.neutral;
                const active = currentSong?._id === song._id;

                return (
                  <div
                    key={song._id}
                    className={`group flex items-center justify-between gap-3 p-3 rounded-xl border transition ${
                      active
                        ? "bg-violet-600/15 border-violet-500/40"
                        : "bg-white/[0.02] border-white/[0.05] hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => playSong(song, filteredSongs)}
                        aria-label={active && isPlaying ? "Pause" : "Play"}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition ${
                          active
                            ? "bg-violet-500 text-white shadow-md shadow-violet-500/30"
                            : "bg-white/[0.06] text-zinc-200 group-hover:bg-violet-600 group-hover:text-white"
                        }`}
                      >
                        {active && isPlaying ? (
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

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {song.title}
                        </p>
                        <p className="text-xs text-zinc-400 truncate">
                          {song.artist || "Unknown Artist"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${meta.pill}`}
                      >
                        <span>{meta.emoji}</span>
                        <span>{meta.label}</span>
                      </span>
                      <span className="text-xs text-zinc-500 tabular-nums w-10 text-right">
                        {formatDuration(song.duration)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
