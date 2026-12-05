import React from 'react'
import useAuth from '../../authentication/hooks/useAuth.js';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../../../components/layout/MainLayout.jsx';

const Dashboard = () => {
  const {user,logout} = useAuth();

  const navigate = useNavigate();

  const handleLogout = async()=>{
      try{
        await logout();
        navigate('/login');
      }catch(error){
        console.error('Error logging out:', error);
      }
  }

  return (
    <MainLayout>
        <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center gap-6">

      <h1 className="text-3xl font-bold">
        Welcome to Moodify AI 🎵
      </h1>

      <p className="text-zinc-300">
        Welcome, {user?.username}
      </p>

      <button
        onClick={handleLogout}
        className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded-lg font-semibold"
      >
        Logout
      </button>

    </div>
    
    </MainLayout>
  )
}

export default Dashboard