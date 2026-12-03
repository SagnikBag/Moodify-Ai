import React from 'react'
import {Link, useNavigate} from 'react-router-dom'
import {useState} from 'react'
import {registerUser} from '../services/auth.api.js'

const Register = () => {
    
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [loading,setLoading] = useState(false);
    const [error,setError] = useState('');
    const navigate = useNavigate();


    const handleSubmit = async (e) =>{
      e.preventDefault();

     

      setError('');

      if(password !==confirmPassword){
        setError('Passwords do not match');
        return;
      }
      setLoading(true);

      try{
        const response = await registerUser({
          username,
          email,
          password
        })
        if(response.success){
          navigate('/login');
        }
      }catch(error){

        setError(error.response?.data?.message ||
          "An error occurred Please try again later"
        );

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
        Create Account
      </h2>

      <p className="text-zinc-400 text-center mt-2 mb-8">
        Join Moodify AI and enjoy music with your mood.
      </p>

      <form onSubmit={handleSubmit}>

        <div className="mb-5">
          <label className="block text-white mb-2">Username</label>
          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white"
          />
        </div>

        <div className="mb-5">
          <label className="block text-white mb-2">Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white"
          />
        </div>

        <div className="mb-5">
          <label className="block text-white mb-2">Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white"
          />
        </div>

        <div className="mb-5">
          <label className="block text-white mb-2">Confirm Password</label>
          <input
            type="password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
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
          {loading? "Creating Account...": "Register"}
        </button>

      </form>

      <p className="text-zinc-400 text-center mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-purple-400">
          Login
        </Link>
      </p>

    </div>
  </div>
);
  
}

export default Register