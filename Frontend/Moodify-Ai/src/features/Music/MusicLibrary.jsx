import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  deleteSong,
  getAllSongs,
  updateSong,
} from "./services/music.api.js";
import { useAppShell } from "../../context/AppShellContext.js";

const MOODS = [
  { id: "all", label: "All", emoji: "🎵" },
  { id: "happy", label: "Happy", emoji: "😊" },
  { id: "sad", label: "Sad", emoji: "😢" },
  { id: "angry", label: "Angry", emoji: "😠" },
  { id: "neutral", label: "Neutral", emoji: "😐" },
];

const MOOD_BADGES = {
  happy: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  sad: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  angry: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  neutral: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
};

const MOOD_GRADIENTS = {
  happy: "from-emerald-500/25 via-teal-500/10 to-transparent",
  sad: "from-sky-500/25 via-indigo-500/10 to-transparent",
  angry: "from-rose-500/25 via-orange-500/10 to-transparent",
  neutral: "from-violet-500/25 via-fuchsia-500/10 to-transparent",
};

const formatDuration = (sec) => {
  if (!sec || Number.isNaN(sec)) return "--:--";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
};

const MusicLibrary = () => {
  const navigate = useNavigate();
  const { searchQuery, setSearchQuery, currentSong, isPlaying, playSong, stopPlayer } =
    useAppShell();

  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMood, setSelectedMood] = useState("all");
  const [viewMode, setViewMode] = useState("grid");

  // Edit / Delete UI state
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editMood, setEditMood] = useState("neutral");
  const [savingId, setSavingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    let active = true;
    const fetchSongs = async () => {
      try {
        const response = await getAllSongs();
        if (active) {
          setSongs(response.songs || []);
        }
      } catch (err) {
        console.error("Failed to fetch songs:", err);
        if (active) setError("Could not load your music library.");
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchSongs();
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const moodCounts = useMemo(() => {
    const counts = { all: songs.length, happy: 0, sad: 0, angry: 0, neutral: 0 };
    songs.forEach((s) => {
      const m = (s.finalMood || s.suggestedMood || "neutral").toLowerCase();
      if (counts[m] !== undefined) counts[m] += 1;
    });
    return counts;
  }, [songs]);

  const filteredSongs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return songs.filter((song) => {
      const mood = (song.finalMood || song.suggestedMood || "neutral").toLowerCase();
      const matchesMood = selectedMood === "all" || mood === selectedMood;
      const matchesQuery =
        !q ||
        song.title?.toLowerCase().includes(q) ||
        song.artist?.toLowerCase().includes(q) ||
        mood.includes(q);
      return matchesMood && matchesQuery;
    });
  }, [songs, selectedMood, searchQuery]);

  const startEdit = (song) => {
    setConfirmDeleteId(null);
    setEditingId(song._id);
    setEditTitle(song.title || "");
    setEditMood((song.finalMood || song.suggestedMood || "neutral").toLowerCase());
  };

  const handleSaveEdit = async (songId) => {
    if (!editTitle.trim()) return;
    setSavingId(songId);
    try {
      const res = await updateSong(songId, {
        title: editTitle.trim(),
        finalMood: editMood,
      });
      setSongs((prev) =>
        prev.map((s) => (s._id === songId ? res.song || { ...s, title: editTitle.trim(), finalMood: editMood } : s))
      );
      setEditingId(null);
      showToast("Track updated successfully.");
    } catch (err) {
      console.error("Update failed:", err);
      showToast(err.response?.data?.message || "Failed to update track.");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (songId) => {
    setSavingId(songId);
    try {
      await deleteSong(songId);
      setSongs((prev) => prev.filter((s) => s._id !== songId));
      if (currentSong?._id === songId) {
        stopPlayer();
      }
      setConfirmDeleteId(null);
      showToast("Track deleted from library.");
    } catch (err) {
      console.error("Delete failed:", err);
      showToast(err.response?.data?.message || "Failed to delete track.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-20 right-6 z-50 rounded-xl bg-[#161624] border border-violet-500/40 px-4 py-2.5 text-xs font-medium text-violet-200 shadow-xl animate-fade-up">
          {toast}
        </div>
      )}

      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            My Music Library
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {songs.length} {songs.length === 1 ? "track" : "tracks"} analyzed and ready for mood matching
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex items-center p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`p-2 rounded-lg transition ${
                viewMode === "grid"
                  ? "bg-violet-600 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`p-2 rounded-lg transition ${
                viewMode === "list"
                  ? "bg-violet-600 text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="8" y1="6" x2="21" y2="6" />
                <line x1="8" y1="12" x2="21" y2="12" />
                <line x1="8" y1="18" x2="21" y2="18" />
                <line x1="3" y1="6" x2="3.01" y2="6" />
                <line x1="3" y1="12" x2="3.01" y2="12" />
                <line x1="3" y1="18" x2="3.01" y2="18" />
              </svg>
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate("/upload")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 shadow-md shadow-violet-600/20 transition"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Upload Song
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {MOODS.map((m) => {
            const active = selectedMood === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMood(m.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                  active
                    ? "bg-violet-600 text-white border-violet-500 shadow-md shadow-violet-600/20"
                    : "bg-white/[0.03] text-zinc-400 border-white/[0.07] hover:text-white hover:bg-white/[0.07]"
                }`}
              >
                <span>{m.emoji}</span>
                <span>{m.label}</span>
                <span
                  className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] ${
                    active ? "bg-white/20 text-white" : "bg-white/[0.06] text-zinc-500"
                  }`}
                >
                  {moodCounts[m.id] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Mobile / Inline Search */}
        <div className="relative md:hidden">
          <input
            type="text"
            placeholder="Filter tracks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3.5 py-2 text-sm rounded-xl bg-white/[0.04] text-white placeholder-zinc-500 border border-white/[0.08] outline-none focus:border-violet-500"
          />
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-2xl bg-rose-500/10 border border-rose-500/25 p-4 text-sm text-rose-300">
          {error}
        </div>
      )}

      {/* Loading Skeletons */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-44 rounded-2xl bg-[#0e0e17] border border-white/[0.06] animate-pulse"
            />
          ))}
        </div>
      ) : filteredSongs.length === 0 ? (
        <div className="rounded-3xl bg-[#0e0e17] border border-dashed border-white/10 p-12 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-2xl mb-4">
            🎧
          </div>
          <h3 className="text-lg font-bold text-white">
            {songs.length === 0 ? "No songs uploaded yet" : "No matching tracks"}
          </h3>
          <p className="text-sm text-zinc-400 mt-1 max-w-md mx-auto">
            {songs.length === 0
              ? "Upload your favorite audio files and let our AI classify their tempo, energy, and mood."
              : "Try clearing your search filter or choosing a different mood category."}
          </p>
          {songs.length === 0 ? (
            <button
              type="button"
              onClick={() => navigate("/upload")}
              className="mt-5 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-sm font-semibold text-white transition"
            >
              Upload Your First Song
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSelectedMood("all");
                setSearchQuery("");
              }}
              className="mt-5 px-5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-sm font-semibold text-white transition"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredSongs.map((song) => {
            const moodKey = (
              song.finalMood ||
              song.suggestedMood ||
              "neutral"
            ).toLowerCase();
            const isActive = currentSong?._id === song._id;
            const isEditing = editingId === song._id;
            const isDeleting = confirmDeleteId === song._id;

            return (
              <div
                key={song._id}
                className={`group relative overflow-hidden rounded-2xl bg-[#0e0e17] border p-5 transition duration-200 ${
                  isActive
                    ? "border-violet-500/60 shadow-lg shadow-violet-500/10"
                    : "border-white/[0.07] hover:border-white/20"
                }`}
              >
                <div
                  className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${
                    MOOD_GRADIENTS[moodKey] || MOOD_GRADIENTS.neutral
                  } opacity-60`}
                />

                <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                  {/* Top Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => playSong(song, filteredSongs)}
                        aria-label={isActive && isPlaying ? "Pause" : "Play"}
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition ${
                          isActive
                            ? "bg-violet-500 text-white shadow-lg shadow-violet-500/30"
                            : "bg-white/10 text-white hover:bg-violet-600"
                        }`}
                      >
                        {isActive && isPlaying ? (
                          <div className="flex items-end gap-0.5 h-4">
                            <span className="w-1 h-full bg-white rounded-full animate-eq-1" />
                            <span className="w-1 h-full bg-white rounded-full animate-eq-2" />
                            <span className="w-1 h-full bg-white rounded-full animate-eq-3" />
                          </div>
                        ) : (
                          <svg className="w-5 h-5 ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="6 4 20 12 6 20 6 4" />
                          </svg>
                        )}
                      </button>

                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-white truncate">
                          {song.title}
                        </h2>
                        <p className="text-xs text-zinc-400 truncate mt-0.5">
                          {song.artist || "Unknown Artist"}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          isEditing ? setEditingId(null) : startEdit(song)
                        }
                        title="Edit track"
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDeleteId(isDeleting ? null : song._id)
                        }
                        title="Delete track"
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          <path d="M10 11v6M14 11v6" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Inline Edit Form */}
                  {isEditing && (
                    <div className="rounded-xl bg-black/40 border border-white/10 p-3 space-y-2.5 animate-fade-up">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Track title"
                        className="w-full px-3 py-1.5 text-xs rounded-lg bg-white/[0.06] border border-white/10 text-white outline-none focus:border-violet-500"
                      />
                      <div className="flex items-center gap-2">
                        <select
                          value={editMood}
                          onChange={(e) => setEditMood(e.target.value)}
                          className="flex-1 px-2.5 py-1.5 text-xs rounded-lg bg-[#141422] border border-white/10 text-white outline-none"
                        >
                          <option value="happy">😊 Happy</option>
                          <option value="sad">😢 Sad</option>
                          <option value="angry">😠 Angry</option>
                          <option value="neutral">😐 Neutral</option>
                        </select>
                        <button
                          type="button"
                          disabled={savingId === song._id}
                          onClick={() => handleSaveEdit(song._id)}
                          className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          {savingId === song._id ? "Saving..." : "Save"}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Inline Delete Confirmation */}
                  {isDeleting && (
                    <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 p-3 flex items-center justify-between gap-2 animate-fade-up">
                      <span className="text-xs text-rose-200">Delete this song?</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1 rounded-lg text-xs text-zinc-300 hover:bg-white/10"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={savingId === song._id}
                          onClick={() => handleDelete(song._id)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-500 disabled:opacity-50"
                        >
                          {savingId === song._id ? "..." : "Delete"}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Metadata Footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-medium capitalize border ${
                          MOOD_BADGES[moodKey] || MOOD_BADGES.neutral
                        }`}
                      >
                        {MOODS.find((m) => m.id === moodKey)?.emoji || "🎵"} {moodKey}
                      </span>
                      {song.audioFeatures?.tempo ? (
                        <span className="text-zinc-500 tabular-nums">
                          {Math.round(song.audioFeatures.tempo)} BPM
                        </span>
                      ) : null}
                    </div>

                    <span className="text-zinc-500 tabular-nums">
                      {formatDuration(song.duration)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="rounded-2xl bg-[#0e0e17] border border-white/[0.07] divide-y divide-white/[0.06] overflow-hidden">
          {filteredSongs.map((song, idx) => {
            const moodKey = (
              song.finalMood ||
              song.suggestedMood ||
              "neutral"
            ).toLowerCase();
            const isActive = currentSong?._id === song._id;

            return (
              <div
                key={song._id}
                className={`flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 transition ${
                  isActive ? "bg-violet-600/10" : "hover:bg-white/[0.03]"
                }`}
              >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                  <span className="hidden sm:inline text-xs text-zinc-500 w-5 tabular-nums">
                    {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => playSong(song, filteredSongs)}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition ${
                      isActive
                        ? "bg-violet-500 text-white"
                        : "bg-white/[0.06] text-zinc-200 hover:bg-violet-600 hover:text-white"
                    }`}
                  >
                    {isActive && isPlaying ? (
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

                <div className="flex items-center gap-3 sm:gap-5 shrink-0">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize border ${
                      MOOD_BADGES[moodKey] || MOOD_BADGES.neutral
                    }`}
                  >
                    {moodKey}
                  </span>
                  <span className="hidden md:inline text-xs text-zinc-500 tabular-nums w-16 text-right">
                    {song.audioFeatures?.tempo
                      ? `${Math.round(song.audioFeatures.tempo)} BPM`
                      : "—"}
                  </span>
                  <span className="text-xs text-zinc-400 tabular-nums w-10 text-right">
                    {formatDuration(song.duration)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(song._id)}
                    title="Delete track"
                    className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MusicLibrary;
