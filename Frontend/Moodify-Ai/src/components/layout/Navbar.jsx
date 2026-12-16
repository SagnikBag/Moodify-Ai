import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import useAuth from "../../features/authentication/hooks/useAuth.js";

const pageTitles = {
  "/dashboard": { title: "Studio Overview", subtitle: "Your mood-driven music hub" },
  "/music": { title: "Music Library", subtitle: "Browse, play & organize your tracks" },
  "/upload": { title: "Upload Music", subtitle: "AI-powered audio mood analysis" },
  "/mood-detection": { title: "AI Mood Detection", subtitle: "Real-time facial expression matching" },
  "/profile": { title: "Your Profile", subtitle: "Account & listening insights" },
};

const Navbar = ({
  searchQuery = "",
  setSearchQuery,
  onMenuClick,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);

  const meta = pageTitles[location.pathname] || {
    title: `Welcome back, ${user?.username || "Creator"}`,
    subtitle: "Moodify AI Studio",
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter" && location.pathname !== "/music") {
      navigate("/music");
    }
  };

  return (
    <header className="sticky top-0 z-30 h-18 bg-[#0b0b12]/80 backdrop-blur-xl border-b border-white/[0.07] flex items-center justify-between gap-4 px-4 sm:px-8">
      {/* Left Side */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open menu"
          className="lg:hidden p-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-300 hover:text-white hover:bg-white/[0.08] transition"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-bold text-white truncate">
            {meta.title}
          </h2>
          <p className="hidden sm:block text-xs text-zinc-400 truncate">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Search Bar */}
        <div className="relative hidden md:block">
          <svg
            className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            placeholder="Search songs, artists, moods..."
            value={searchQuery}
            onChange={(e) => setSearchQuery?.(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            className="w-60 lg:w-72 pl-10 pr-9 py-2 text-sm rounded-xl bg-white/[0.04] text-white placeholder-zinc-500 border border-white/[0.08] outline-none focus:border-violet-500/70 focus:bg-white/[0.07] transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery?.("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Quick Detect CTA */}
        <button
          type="button"
          onClick={() => navigate("/mood-detection")}
          className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-violet-500/15 text-violet-300 border border-violet-500/30 hover:bg-violet-500/25 hover:text-white transition"
        >
          <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
          Detect Mood
        </button>

        {/* User Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] transition"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-sm font-bold shadow-sm">
              {user?.username?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <span className="hidden sm:inline text-sm font-medium text-zinc-200 max-w-[110px] truncate">
              {user?.username || "User"}
            </span>
            <svg
              className={`w-4 h-4 text-zinc-400 transition-transform duration-200 ${
                isOpen ? "rotate-180" : ""
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {isOpen && (
            <div className="absolute right-0 top-13 w-64 bg-[#12121c] border border-white/10 rounded-2xl p-3 shadow-2xl shadow-black/60 z-50 animate-fade-up">
              <div className="px-3 py-2">
                <p className="text-sm font-semibold text-white truncate">
                  {user?.username}
                </p>
                <p className="text-xs text-zinc-400 truncate mt-0.5">
                  {user?.email}
                </p>
              </div>

              <div className="h-px bg-white/[0.07] my-2" />

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  navigate("/profile");
                }}
                className="w-full flex items-center gap-2.5 text-left text-sm text-zinc-200 px-3 py-2 hover:bg-white/[0.06] rounded-xl transition"
              >
                <svg className="w-4 h-4 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21a8 8 0 0 0-16 0" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                My Profile
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  navigate("/upload");
                }}
                className="w-full flex items-center gap-2.5 text-left text-sm text-zinc-200 px-3 py-2 hover:bg-white/[0.06] rounded-xl transition"
              >
                <svg className="w-4 h-4 text-zinc-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                Upload Track
              </button>

              <div className="h-px bg-white/[0.07] my-2" />

              <button
                type="button"
                onClick={async () => {
                  await logout();
                  setIsOpen(false);
                  navigate("/login");
                }}
                className="w-full flex items-center gap-2.5 text-left text-sm text-rose-400 px-3 py-2 hover:bg-rose-500/10 rounded-xl transition"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
