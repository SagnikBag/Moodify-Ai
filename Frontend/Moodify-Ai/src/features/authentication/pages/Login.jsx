import React from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {useState} from 'react';
import {loginUser,getCurrentUser} from '../services/auth.api.js';
import useAuth from '../hooks/useAuth.js';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const {setUser} = useAuth();
  
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState(null);
  
  const handleSubmit = async(e)=>{
    e.preventDefault();
    setError("");
    setLoading(true);

    try{
      const response = await loginUser({
        email,password
      });

      if(response.success){

        const userResponse = await getCurrentUser();
        setUser(userResponse.user);

        navigate('/dashboard');
      }

    }catch(error){
      setError(error.response?.data?.message || "Login failed. Please try again.");
    }finally{
      setLoading(false);
    }
  }

  return (
  <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">

    <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8">

      <h1 className="text-3xl font-bold text-purple-500 text-center">
        Moodify AI
      </h1>

      <h2 className="text-2xl font-semibold text-white text-center mt-8">
        Welcome Back!
      </h2>

      <p className="text-zinc-400 text-center mt-2 mb-8">
        Login to continue your musical journey.
      </p>

      <form onSubmit = {handleSubmit}>
        <div className="mb-5">
          <label className="block text-white mb-2">
            Email Address
          </label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white"
          />
        </div>

        <div className="mb-5">
          <label className="block text-white mb-2">
            Password
          </label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white"
          />
        </div>

        {error && (
        <p className="text-red-400 text-sm mb-4">
        {error}
        </p>
    )}

        <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 text-white font-semibold p-3 rounded-lg"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
      </form>

      <p className="text-zinc-400 text-center mt-6">
        Don't have an account?{" "}
        <Link to="/register" className="text-purple-400">
          Register
        </Link>
      </p>

    </div>
  </div>
);
}

export default Login