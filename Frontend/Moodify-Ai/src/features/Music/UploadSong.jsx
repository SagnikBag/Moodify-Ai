import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { updateSong, uploadSong } from "./services/music.api.js";
import { useAppShell } from "../../context/AppShellContext.js";

const formatBytes = (bytes) => {
  if (!bytes) return "0 MB";
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const UploadSong = () => {
  const navigate = useNavigate();
  const { playSong } = useAppShell();

  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [audioFile, setAudioFile] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [mood, setMood] = useState("auto");

  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [uploadedSong, setUploadedSong] = useState(null);

  const audioPreviewUrl = useMemo(
    () => (audioFile ? URL.createObjectURL(audioFile) : ""),
    [audioFile]
  );

  const coverPreviewUrl = useMemo(
    () => (coverImage ? URL.createObjectURL(coverImage) : ""),
    [coverImage]
  );

  useEffect(() => {
    return () => {
      if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    };
  }, [audioPreviewUrl]);

  useEffect(() => {
    return () => {
      if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
    };
  }, [coverPreviewUrl]);

  const handleAudioSelect = (file) => {
    if (!file) return;
    if (!file.type.startsWith("audio/")) {
      setError("Please choose a valid audio file (MP3, WAV, M4A, etc.).");
      return;
    }
    setError("");
    setAudioFile(file);
    if (!title.trim()) {
      const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ");
      setTitle(cleanName);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    handleAudioSelect(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setUploadedSong(null);

    if (!title.trim()) {
      setError("Please enter a song title.");
      return;
    }

    if (!audioFile) {
      setError("Please select or drop an audio file.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("artist", artist.trim() || "Unknown Artist");
    formData.append("audio", audioFile);

    setUploading(true);

    try {
      const response = await uploadSong(formData);
      let finalSong = response.song;

      // If user explicitly chose a mood override instead of AI auto-detect, persist it
      if (mood !== "auto" && finalSong?._id && finalSong.finalMood !== mood) {
        try {
          const updated = await updateSong(finalSong._id, { finalMood: mood });
          if (updated?.song) finalSong = updated.song;
        } catch (patchErr) {
          console.warn("Could not apply manual mood override:", patchErr);
        }
      }

      setUploadedSong(finalSong);
      setTitle("");
      setArtist("");
      setAudioFile(null);
      setCoverImage(null);
      setMood("auto");
    } catch (err) {
      console.error("Upload Error:", err);
      setError(
        err.response?.data?.message ||
          "Song upload failed. Make sure the backend & AI service are running."
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Upload & Analyze Music
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Drop your audio file below — our AI extracts tempo, energy, and mood automatically.
        </p>
      </div>

      {/* Upload Success Card */}
      {uploadedSong && (
        <div className="rounded-2xl bg-gradient-to-r from-emerald-500/15 via-[#0e0e17] to-violet-500/15 border border-emerald-500/30 p-5 sm:p-6 animate-fade-up">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 mb-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Uploaded & Analyzed Successfully
              </span>
              <h2 className="text-lg font-bold text-white">
                {uploadedSong.title}
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {uploadedSong.artist} • Mood:{" "}
                <span className="text-violet-300 font-semibold capitalize">
                  {uploadedSong.finalMood || uploadedSong.suggestedMood}
                </span>
                {uploadedSong.audioFeatures?.tempo
                  ? ` • ${Math.round(uploadedSong.audioFeatures.tempo)} BPM`
                  : ""}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => playSong(uploadedSong, [uploadedSong])}
                className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white transition"
              >
                ▶ Play Track
              </button>
              <button
                type="button"
                onClick={() => navigate("/music")}
                className="px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-semibold text-white transition"
              >
                Open Library
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-3xl bg-[#0e0e17] border border-white/[0.08] p-6 sm:p-8 shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Drag & Drop Audio Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`relative rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition ${
              dragActive
                ? "border-violet-400 bg-violet-500/10"
                : audioFile
                ? "border-emerald-500/40 bg-emerald-500/[0.04]"
                : "border-white/15 bg-white/[0.02] hover:border-violet-500/40"
            }`}
          >
            <input
              id="audio-upload-input"
              type="file"
              accept="audio/*"
              onChange={(e) => handleAudioSelect(e.target.files?.[0])}
              className="hidden"
            />

            <label
              htmlFor="audio-upload-input"
              className="cursor-pointer flex flex-col items-center gap-2"
            >
              <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-500/25 flex items-center justify-center text-violet-300 mb-1">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>

              {audioFile ? (
                <>
                  <p className="text-sm font-semibold text-white">
                    {audioFile.name}
                  </p>
                  <p className="text-xs text-emerald-300">
                    {formatBytes(audioFile.size)} • Click to replace file
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold text-white">
                    Drag & drop your audio file here, or{" "}
                    <span className="text-violet-400 underline underline-offset-4">
                      browse
                    </span>
                  </p>
                  <p className="text-xs text-zinc-500">
                    Supports MP3, WAV, FLAC, M4A, OGG
                  </p>
                </>
              )}
            </label>

            {audioPreviewUrl && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <audio
                  controls
                  src={audioPreviewUrl}
                  className="w-full h-9 opacity-90"
                />
              </div>
            )}
          </div>

          {/* Metadata Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                Song Title *
              </label>
              <input
                type="text"
                placeholder="e.g., Midnight Echoes"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-violet-500 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                Artist Name
              </label>
              <input
                type="text"
                placeholder="e.g., Nova Synth"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-violet-500 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Mood Selection */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                Mood Tagging Mode
              </label>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="w-full rounded-xl bg-[#141422] border border-white/[0.09] px-4 py-3 text-sm text-white outline-none focus:border-violet-500 transition"
              >
                <option value="auto">✨ Auto-detect with AI (Recommended)</option>
                <option value="happy">😊 Happy</option>
                <option value="sad">😢 Sad</option>
                <option value="angry">😠 Angry</option>
                <option value="neutral">😐 Neutral</option>
              </select>
            </div>

            {/* Optional Cover Art */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                Cover Image (Optional Preview)
              </label>
              <div className="flex items-center gap-3">
                <label className="flex-1 cursor-pointer rounded-xl bg-white/[0.04] border border-white/[0.09] px-4 py-3 text-sm text-zinc-400 hover:text-white hover:border-white/20 transition truncate">
                  {coverImage ? coverImage.name : "Choose image file..."}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setCoverImage(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
                {coverPreviewUrl && (
                  <img
                    src={coverPreviewUrl}
                    alt="Cover preview"
                    className="w-11 h-11 rounded-xl object-cover border border-white/15 shrink-0"
                  />
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-4 py-3 text-sm text-rose-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={uploading}
            className="w-full py-3.5 px-6 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-60 disabled:cursor-not-allowed transition shadow-lg shadow-violet-600/25 flex items-center justify-center gap-2.5"
          >
            {uploading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Uploading & Analyzing Audio with AI...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <span>Upload & Analyze Track</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadSong;
