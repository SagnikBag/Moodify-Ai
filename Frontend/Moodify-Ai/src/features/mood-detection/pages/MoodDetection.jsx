import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllSongs } from "../../Music/services/music.api.js";
import { createFaceLandmarker } from "./service/facedetection.js";
import { useAppShell } from "../../../context/AppShellContext.js";

const MOOD_DETAILS = {
  Happy: {
    emoji: "😊",
    color: "text-emerald-300",
    bg: "bg-emerald-500/15 border-emerald-500/30",
    desc: "Upbeat, bright, and high-energy tracks",
  },
  Sad: {
    emoji: "😢",
    color: "text-sky-300",
    bg: "bg-sky-500/15 border-sky-500/30",
    desc: "Melodic, reflective, and soothing tracks",
  },
  Angry: {
    emoji: "😠",
    color: "text-rose-300",
    bg: "bg-rose-500/15 border-rose-500/30",
    desc: "Intense, driving, and high-impact tracks",
  },
  Neutral: {
    emoji: "😐",
    color: "text-violet-300",
    bg: "bg-violet-500/15 border-violet-500/30",
    desc: "Balanced, chill, and steady-tempo tracks",
  },
  Unknown: {
    emoji: "🎭",
    color: "text-zinc-400",
    bg: "bg-white/[0.05] border-white/10",
    desc: "Start camera or choose a mood to get recommendations",
  },
};

const MoodDetection = () => {
  const navigate = useNavigate();
  const { currentSong, isPlaying, playSong } = useAppShell();

  const videoRef = useRef(null);
  const faceLandmarkerRef = useRef(null);
  const moodLockedRef = useRef(false);

  const [modelReady, setModelReady] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [moodLocked, setMoodLocked] = useState(false);
  const [error, setError] = useState("");
  const [faceDetected, setFaceDetected] = useState(false);
  const [facialExpression, setFacialExpression] = useState("Waiting for scan");
  const [detectedMood, setDetectedMood] = useState("Unknown");
  const [metrics, setMetrics] = useState({
    smile: 0,
    frown: 0,
    tension: 0,
  });

  const [songs, setSongs] = useState([]);
  const [loadingSongs, setLoadingSongs] = useState(true);

  useEffect(() => {
    moodLockedRef.current = moodLocked;
  }, [moodLocked]);

  // Load MediaPipe FaceLandmarker
  useEffect(() => {
    let isMounted = true;
    const videoEl = videoRef.current;

    const loadModel = async () => {
      try {
        const model = await createFaceLandmarker();
        if (!isMounted) {
          model.close();
          return;
        }
        faceLandmarkerRef.current = model;
        setModelReady(true);
      } catch (err) {
        console.error("Model Loading Error:", err);
        if (isMounted) setError("Failed to load AI facial landmark model.");
      }
    };

    loadModel();

    return () => {
      isMounted = false;
      faceLandmarkerRef.current?.close();
      const stream = videoEl?.srcObject;
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Load user's songs
  useEffect(() => {
    let active = true;
    const fetchSongs = async () => {
      try {
        const response = await getAllSongs();
        if (active) {
          setSongs(response.songs || []);
        }
      } catch (err) {
        console.error("Failed to load songs:", err);
      } finally {
        if (active) setLoadingSongs(false);
      }
    };
    fetchSongs();
    return () => {
      active = false;
    };
  }, []);

  const recommendedSongs = useMemo(() => {
    if (detectedMood === "Unknown") return [];
    return songs.filter(
      (song) =>
        (song.finalMood || song.suggestedMood || "neutral").toLowerCase() ===
        detectedMood.toLowerCase()
    );
  }, [detectedMood, songs]);

  const startCamera = async () => {
    try {
      setError("");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraOn(true);
    } catch (err) {
      console.error("Camera Error:", err);
      if (err.name === "NotFoundError") {
        setError("No webcam found. You can still test moods manually below.");
      } else if (err.name === "NotAllowedError") {
        setError("Camera permission denied. Please allow camera access.");
      } else {
        setError("Unable to access camera.");
      }
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject;
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
    }
    setCameraOn(false);
    setFaceDetected(false);
    setMetrics({ smile: 0, frown: 0, tension: 0 });
    if (!moodLockedRef.current) {
      setFacialExpression("Camera stopped");
    }
  };

  const detectFace = () => {
    const video = videoRef.current;
    const faceLandmarker = faceLandmarkerRef.current;
    if (!video || !faceLandmarker || video.readyState < 2) return;

    const results = faceLandmarker.detectForVideo(video, performance.now());
    const hasFace = results.faceLandmarks.length > 0;
    setFaceDetected(hasFace);

    if (!hasFace) {
      if (!moodLockedRef.current) {
        setFacialExpression("Looking for face...");
      }
      return;
    }

    if (results.faceBlendshapes.length > 0) {
      const categories = results.faceBlendshapes[0].categories;
      const getScore = (name) =>
        categories.find((item) => item.categoryName === name)?.score || 0;

      const smileScore =
        (getScore("mouthSmileLeft") + getScore("mouthSmileRight")) / 2;
      const frownScore =
        (getScore("mouthFrownLeft") +
          getScore("mouthFrownRight") +
          getScore("browInnerUp")) /
        3;
      const browDownScore =
        (getScore("browDownLeft") + getScore("browDownRight")) / 2;
      const mouthPressScore =
        (getScore("mouthPressLeft") + getScore("mouthPressRight")) / 2;
      const tensionScore = (browDownScore + mouthPressScore) / 2;

      setMetrics({
        smile: Math.min(100, Math.round(smileScore * 100)),
        frown: Math.min(100, Math.round(frownScore * 100)),
        tension: Math.min(100, Math.round(tensionScore * 100)),
      });

      if (moodLockedRef.current) return;

      if (smileScore > 0.45) {
        setFacialExpression("Smiling");
        setDetectedMood("Happy");
      } else if (browDownScore > 0.45 && mouthPressScore > 0.4) {
        setFacialExpression("Tense / Angry");
        setDetectedMood("Angry");
      } else if (frownScore > 0.3) {
        setFacialExpression("Melancholic / Frown");
        setDetectedMood("Sad");
      } else {
        setFacialExpression("Calm / Neutral");
        setDetectedMood("Neutral");
      }
    }
  };

  useEffect(() => {
    if (!cameraOn) return;
    const intervalId = setInterval(() => {
      if (faceLandmarkerRef.current) {
        detectFace();
      }
    }, 120);
    return () => clearInterval(intervalId);
  }, [cameraOn]);

  const handleManualMood = (moodName) => {
    setDetectedMood(moodName);
    setFacialExpression(`Manual selection (${moodName})`);
    setMoodLocked(true);
  };

  const activeMoodMeta = MOOD_DETAILS[detectedMood] || MOOD_DETAILS.Unknown;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            AI Mood Detection Studio
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Real-time facial blendshape analysis powered by MediaPipe Vision
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${
              modelReady
                ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/25"
                : "bg-amber-500/10 text-amber-300 border-amber-500/25"
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                modelReady ? "bg-emerald-400" : "bg-amber-400 animate-ping"
              }`}
            />
            {modelReady ? "Vision Model Ready" : "Loading AI Model..."}
          </span>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Camera & Live Telemetry */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-3xl bg-[#0e0e17] border border-white/[0.08] p-5 sm:p-6">
            {/* Camera Viewport */}
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[#06060a] border border-white/10">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover -scale-x-100 transition-opacity duration-300 ${
                  cameraOn ? "opacity-100" : "opacity-0"
                }`}
              />

              {!cameraOn && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-violet-500/15 border border-violet-500/25 flex items-center justify-center mb-3">
                    <svg className="w-8 h-8 text-violet-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M23 7l-7 5 7 5V7z" />
                      <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-white">
                    Camera Preview is Off
                  </p>
                  <p className="text-xs text-zinc-400 mt-1 max-w-xs">
                    Start your webcam to scan facial expressions locally in your browser.
                  </p>
                </div>
              )}

              {/* HUD Overlay Badges */}
              {cameraOn && (
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md border ${
                      faceDetected
                        ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/30"
                        : "bg-amber-500/20 text-amber-200 border-amber-400/30"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        faceDetected ? "bg-emerald-400" : "bg-amber-400 animate-pulse"
                      }`}
                    />
                    {faceDetected ? "Face Locked" : "Searching for face..."}
                  </span>

                  {moodLocked && (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/30 text-violet-100 border border-violet-400/40 backdrop-blur-md">
                      🔒 Mood Locked
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Camera Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={!modelReady && !cameraOn}
                  onClick={cameraOn ? stopCamera : startCamera}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    cameraOn
                      ? "bg-rose-600/90 hover:bg-rose-500 text-white"
                      : "bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-lg shadow-violet-600/25 disabled:opacity-50"
                  }`}
                >
                  {cameraOn ? "Stop Camera" : "Start Camera"}
                </button>

                <button
                  type="button"
                  onClick={() => setMoodLocked((prev) => !prev)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition ${
                    moodLocked
                      ? "bg-violet-500/20 text-violet-200 border-violet-500/40"
                      : "bg-white/[0.04] text-zinc-300 border-white/10 hover:bg-white/[0.08]"
                  }`}
                >
                  {moodLocked ? "🔒 Unlock Live Scan" : "🔓 Lock Detected Mood"}
                </button>
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-xl bg-rose-500/10 border border-rose-500/25 px-4 py-3 text-xs sm:text-sm text-rose-300">
                {error}
              </div>
            )}
          </div>

          {/* Expression Telemetry + Manual Mood Override */}
          <div className="rounded-3xl bg-[#0e0e17] border border-white/[0.08] p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white">
                  Expression Telemetry
                </h2>
                <p className="text-xs text-zinc-400">
                  Live facial muscle activation scores
                </p>
              </div>
              <span className="text-xs font-medium text-violet-300">
                {facialExpression}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-zinc-400">Smile</span>
                  <span className="text-emerald-300 tabular-nums">{metrics.smile}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full transition-all duration-150"
                    style={{ width: `${metrics.smile}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-zinc-400">Melancholy</span>
                  <span className="text-sky-300 tabular-nums">{metrics.frown}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full bg-sky-400 rounded-full transition-all duration-150"
                    style={{ width: `${metrics.frown}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-zinc-400">Tension</span>
                  <span className="text-rose-300 tabular-nums">{metrics.tension}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full bg-rose-400 rounded-full transition-all duration-150"
                    style={{ width: `${metrics.tension}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/[0.07]">
              <p className="text-xs text-zinc-400 mb-2.5">
                Or pick a mood manually to preview recommendations:
              </p>
              <div className="flex flex-wrap gap-2">
                {["Happy", "Sad", "Angry", "Neutral"].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleManualMood(m)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      detectedMood === m
                        ? "bg-violet-600 text-white border-violet-500"
                        : "bg-white/[0.03] text-zinc-300 border-white/[0.08] hover:bg-white/[0.08]"
                    }`}
                  >
                    <span>{MOOD_DETAILS[m].emoji}</span>
                    <span>{m}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Detected Mood + Recommended Playlist */}
        <div className="lg:col-span-5 space-y-5">
          {/* Active Mood Card */}
          <div
            className={`rounded-3xl border p-6 transition ${activeMoodMeta.bg}`}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-300/80">
                  Detected Mood
                </p>
                <h2 className={`text-3xl font-extrabold mt-1 ${activeMoodMeta.color}`}>
                  {detectedMood}
                </h2>
                <p className="text-xs text-zinc-300 mt-1.5">
                  {activeMoodMeta.desc}
                </p>
              </div>
              <div className="w-16 h-16 rounded-2xl bg-black/25 border border-white/10 flex items-center justify-center text-4xl shrink-0">
                {activeMoodMeta.emoji}
              </div>
            </div>

            {recommendedSongs.length > 0 && (
              <button
                type="button"
                onClick={() => playSong(recommendedSongs[0], recommendedSongs)}
                className="mt-5 w-full py-2.5 px-4 rounded-xl bg-white text-zinc-950 font-semibold text-sm hover:bg-zinc-200 transition flex items-center justify-center gap-2"
              >
                <span>▶ Play All {detectedMood} Vibes ({recommendedSongs.length})</span>
              </button>
            )}
          </div>

          {/* Recommended Songs Panel */}
          <div className="rounded-3xl bg-[#0e0e17] border border-white/[0.08] p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white">
                Matched Soundtrack
              </h3>
              <span className="text-xs text-zinc-400">
                {recommendedSongs.length} matched
              </span>
            </div>

            {loadingSongs ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-14 rounded-xl bg-white/[0.04] animate-pulse"
                  />
                ))}
              </div>
            ) : detectedMood === "Unknown" ? (
              <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">
                <p className="text-sm font-medium text-zinc-300">
                  No mood detected yet
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  Turn on your webcam or pick a mood chip to see matching songs from your library.
                </p>
              </div>
            ) : recommendedSongs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">
                <p className="text-sm font-medium text-zinc-300">
                  No {detectedMood.toLowerCase()} songs in your library
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  Upload a track or update a song's mood in your Music Library.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/upload")}
                  className="mt-4 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white transition"
                >
                  Upload a Track
                </button>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {recommendedSongs.map((song) => {
                  const isActive = currentSong?._id === song._id;
                  return (
                    <div
                      key={song._id}
                      className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition ${
                        isActive
                          ? "bg-violet-600/15 border-violet-500/40"
                          : "bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.05]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => playSong(song, recommendedSongs)}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition ${
                            isActive
                              ? "bg-violet-500 text-white"
                              : "bg-white/[0.07] text-white hover:bg-violet-600"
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

                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium capitalize bg-white/[0.06] text-zinc-300 shrink-0">
                        {song.finalMood || song.suggestedMood}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoodDetection;
