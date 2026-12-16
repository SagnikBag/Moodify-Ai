import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, getCurrentUser } from "../services/auth.api.js";
import useAuth from "../hooks/useAuth.js";
import AuthForm, { AuthInput } from "../components/AuthForm.jsx";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await loginUser({ email, password });

      if (response.success) {
        const userResponse = await getCurrentUser();
        setUser(userResponse.user);
        navigate("/dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthForm
      title="Welcome Back"
      subtitle="Sign in to continue your mood-driven musical journey."
      error={error}
      loading={loading}
      submitLabel="Sign In"
      loadingLabel="Signing in..."
      onSubmit={handleSubmit}
      footerText="Don't have an account?"
      footerLinkText="Create Account"
      footerLinkTo="/register"
    >
      <AuthInput
        label="Email Address"
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
      />
      <AuthInput
        label="Password"
        type="password"
        placeholder="Enter your password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
      />
    </AuthForm>
  );
};

export default Login;
