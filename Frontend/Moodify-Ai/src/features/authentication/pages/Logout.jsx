import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

const Logout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const performLogout = async () => {
      try {
        await logout();
        if (active) {
          navigate("/login", { replace: true });
        }
      } catch (err) {
        if (active) {
          setError(err?.response?.data?.message || "Failed to log out cleanly.");
        }
      }
    };
    performLogout();
    return () => {
      active = false;
    };
  }, [logout, navigate]);

  return (
    <div className="min-h-screen bg-[#07070c] flex items-center justify-center p-4">
      <div className="rounded-2xl bg-[#0e0e17] border border-white/10 p-8 text-center max-w-sm w-full">
        {error ? (
          <>
            <p className="text-rose-400 text-sm mb-4">{error}</p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition"
            >
              Back to Login
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <span className="w-7 h-7 border-2 border-violet-500/30 border-t-violet-400 rounded-full animate-spin" />
            <p className="text-sm text-zinc-300">Signing you out...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Logout;
