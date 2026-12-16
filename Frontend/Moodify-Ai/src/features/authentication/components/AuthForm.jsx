import { useState } from "react";
import { Link } from "react-router-dom";

export const AuthInput = ({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  required = true,
  autoComplete,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
        {label}
      </label>
      <div className="relative">
        <input
          type={resolvedType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          autoComplete={autoComplete}
          className="w-full rounded-xl bg-white/[0.04] border border-white/[0.09] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-violet-500 focus:bg-white/[0.07] focus:ring-2 focus:ring-violet-500/20"
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 p-1 transition"
          >
            {showPassword ? (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

const AuthForm = ({
  title,
  subtitle,
  error,
  loading,
  submitLabel,
  loadingLabel,
  onSubmit,
  footerText,
  footerLinkText,
  footerLinkTo,
  children,
}) => {
  return (
    <div className="relative min-h-screen bg-[#07070c] flex items-center justify-center p-4 overflow-hidden">
      {/* Ambient Orbs */}
      <div className="pointer-events-none absolute -top-32 left-1/4 w-96 h-96 rounded-full bg-violet-600/20 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 w-96 h-96 rounded-full bg-fuchsia-600/15 blur-[140px]" />

      <div className="relative z-10 w-full max-w-md animate-fade-up">
        <div className="rounded-3xl bg-[#0e0e17]/90 backdrop-blur-2xl border border-white/[0.08] p-7 sm:p-9 shadow-2xl shadow-black/60">
          {/* Logo */}
          <div className="flex flex-col items-center text-center mb-7">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/30 mb-4">
              <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
            </div>
            <span className="text-xs font-semibold uppercase tracking-widest text-violet-400">
              Moodify AI
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1.5 tracking-tight">
              {title}
            </h1>
            <p className="text-sm text-zinc-400 mt-1.5">{subtitle}</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            {children}

            {error && (
              <div className="rounded-xl bg-rose-500/10 border border-rose-500/25 px-4 py-3 text-xs sm:text-sm text-rose-300 flex items-center gap-2">
                <svg className="w-4 h-4 shrink-0 text-rose-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition shadow-lg shadow-violet-600/25 flex items-center justify-center gap-2"
            >
              {loading && (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              {loading ? loadingLabel : submitLabel}
            </button>
          </form>

          {footerText && (
            <p className="text-sm text-zinc-400 text-center mt-6">
              {footerText}{" "}
              <Link
                to={footerLinkTo}
                className="font-semibold text-violet-400 hover:text-violet-300 transition"
              >
                {footerLinkText}
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthForm;
