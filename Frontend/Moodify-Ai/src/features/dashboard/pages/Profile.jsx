import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../authentication/hooks/useAuth.js";
import { getAllSongs } from "../../Music/services/music.api.js";

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [songCount, setSongCount] = useState(0);
  const [topMood, setTopMood] = useState("neutral");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    getAllSongs()
      .then((res) => {
        if (!active) return;
        const list = res.songs || [];
        setSongCount(list.length);
        if (list.length > 0) {
          const counts = {};
          list.forEach((s) => {
            const m = (s.finalMood || s.suggestedMood || "neutral").toLowerCase();
            counts[m] = (counts[m] || 0) + 1;
          });
          const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
          if (best) setTopMood(best);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate("/login");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-up">
      {/* Profile Identity Card */}
      <div className="rounded-3xl bg-gradient-to-br from-violet-600/20 via-[#0e0e17] to-fuchsia-600/10 border border-white/10 p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-3xl font-extrabold text-white shadow-xl shadow-violet-500/30">
            {user?.username?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-violet-500/20 text-violet-300 border border-violet-500/30 mb-2">
              Studio Member
            </span>
            <h1 className="text-2xl font-bold text-white">{user?.username}</h1>
            <p className="text-sm text-zinc-400 mt-0.5">{user?.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-300 bg-rose-500/10 border border-rose-500/25 hover:bg-rose-500/20 transition disabled:opacity-50"
        >
          {loggingOut ? "Signing out..." : "Sign Out"}
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#0e0e17] border border-white/[0.07] p-5">
          <p className="text-xs uppercase tracking-wider text-zinc-400">
            Uploaded Songs
          </p>
          <p className="text-2xl font-bold text-white mt-2">{songCount}</p>
        </div>

        <div className="rounded-2xl bg-[#0e0e17] border border-white/[0.07] p-5">
          <p className="text-xs uppercase tracking-wider text-zinc-400">
            Signature Vibe
          </p>
          <p className="text-2xl font-bold text-white mt-2 capitalize">
            {topMood}
          </p>
        </div>

        <div className="rounded-2xl bg-[#0e0e17] border border-white/[0.07] p-5">
          <p className="text-xs uppercase tracking-wider text-zinc-400">
            AI Vision Status
          </p>
          <p className="text-2xl font-bold text-emerald-400 mt-2">Active</p>
        </div>
      </div>

      {/* Shortcuts */}
      <div className="rounded-2xl bg-[#0e0e17] border border-white/[0.07] p-6">
        <h2 className="text-base font-bold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => navigate("/mood-detection")}
            className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/[0.07] hover:bg-white/[0.06] transition text-left"
          >
            <div>
              <p className="text-sm font-semibold text-white">Launch Mood Camera</p>
              <p className="text-xs text-zinc-400 mt-0.5">Match tracks to facial emotion</p>
            </div>
            <span className="text-violet-400">→</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/upload")}
            className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/[0.07] hover:bg-white/[0.06] transition text-left"
          >
            <div>
              <p className="text-sm font-semibold text-white">Upload New Audio</p>
              <p className="text-xs text-zinc-400 mt-0.5">Auto-analyze BPM & mood</p>
            </div>
            <span className="text-violet-400">→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
