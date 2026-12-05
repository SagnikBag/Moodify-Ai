import React from 'react';
import useAuth from '../../features/authentication/hooks/useAuth.js';
import {useState} from 'react';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {

    const [search,setSearch] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const {user,logout} = useAuth();
    const navigate = useNavigate()
  return (
    <header className="h-16 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between px-8">

      {/* Left Side */}
      <div>
        <h2 className="text-xl font-semibold text-white">
          Welcome back, {user?.username} 👋
        </h2>
      </div>

      {/* Right Side */}
      {/* Right Side */}
<div className="flex items-center gap-6">

  {/* Search Bar */}
  <div className="relative">

  <input
    type="text"
    placeholder="Search your music..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    className="w-64 px-4 py-2 rounded-lg bg-zinc-800 text-white border border-zinc-700 outline-none focus:border-purple-500"
  />
  {search && ( <button
  onClick={()=> setSearch('')}
  className="absolute right-3 top-2 text-zinc-400 hover:text-white"
  > ✕
  </button>)}
    </div>

  {/* User Avatar */}
  {/* User Dropdown */}
<div className="relative">

  <button
    onClick={() => setIsOpen(!isOpen)}
    className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold"
  >
    {user?.username?.charAt(0).toUpperCase()}
  </button>

  {isOpen && (
    <div className="absolute right-0 top-14 w-56 bg-zinc-800 border border-zinc-700 rounded-xl p-4 shadow-xl z-50">

      <h3 className="text-white font-semibold">
        {user?.username}
      </h3>

      <p className="text-zinc-400 text-sm mt-1">
        {user?.email}
      </p>

      <hr className="border-zinc-700 my-3" />

      <button
      onClick={()=>{
        setIsOpen(false);
        navigate('/profile')
      }}
      className="w-full text-left text-white p-2 hover:bg-zinc-700 rounded-lg">
        My Profile
      </button>

      <button
     onClick={async()=>{
      await logout();
      setIsOpen(false);
      navigate("/login")
     }}
      className="w-full text-left text-red-400 p-2 hover:bg-zinc-700 rounded-lg">
        Logout
      </button>

    </div>
  )}

</div>

</div>

    </header>
  );
}

export default Navbar