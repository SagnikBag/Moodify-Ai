import React from 'react'
import {NavLink} from 'react-router-dom';

const Sidebar = () => {

  return (
    <aside className="w-64 min-h-screen bg-zinc-950 border-r border-zinc-800 text-white p-6">

      <h1 className="text-2xl font-bold text-purple-500 mb-10">
        Moodify AI 🎵
      </h1>

      <nav className="flex flex-col gap-4">

        <NavLink
        to="/dashboard"
        className={({isActive}) => `p-3 rounded-lg ${
        isActive? 'bg-purple-600 text-white' :
        "text-zinc-600 hover:bg-zinc-800"}`
    }
        >
          Dashboard
        </NavLink>

        <NavLink
        to='/music'
        className = {({isActive})=> `p-3 rounded-lg
        ${isActive?
        'bg-purple-600 textwhite':
        "text-zinc-600 hover:bg-zinc-800"}`}>
        My Music
        </NavLink>

        <NavLink
         to='/upload'
          className = {({isActive})=> `p-3 rounded-lg
          ${isActive?
          'bg-purple-600 text-white':
          "text-zinc-600 hover:bg-zinc-800"}`}
          >
         Upload Songs
        </NavLink>

        <NavLink
         to='/mood-detection'
          className = {({isActive})=> `p-3 rounded-lg
          ${isActive?
          'bg-purple-600 textwhite':
          "text-zinc-600 hover:bg-zinc-800"}`}
          >
         Mood Detection
        </NavLink>

        <NavLink
        to= '/profile'
        className = {({isActive})=> `p-3 rounded-lg
        ${isActive?
        'bg-purple-600 textwhite':
        "text-zinc-600 hover:bg-zinc-800"}`}>
            Profile
        </NavLink>

      </nav>

    </aside>
  );
};

export default Sidebar;