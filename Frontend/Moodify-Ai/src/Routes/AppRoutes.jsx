import React from 'react'
import {Routes, Route,Navigate} from 'react-router-dom';
import Login from '../features/authentication/pages/Login.jsx';
import Register from '../features/authentication/pages/Register.jsx';
import Dashboard from '../features/dashboard/pages/Dashboard.jsx';
import ProtectedRoute from '../features/authentication/components/ProtectedRoute.jsx';
import MusicLibrary from '../features/Music/MusicLibrary.jsx'
import UploadSong from '../features/Music/UploadSong.jsx'
import MoodDetection from '../features/mood-detection/pages/MoodDetection.jsx'
import MainLayout from '../components/layout/MainLayout.jsx'

const AppRoutes = () => {

  console.log("MainLayout imported:", MainLayout);
  return (
    <Routes>
       <Route path="/" element={<Navigate to="/register" replace />} />

      {/* Public Routes */}
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />



      {/* Protected Routes */}
     <Route path='/dashboard' element ={
      
    <ProtectedRoute>
        <MainLayout>
          <Dashboard/>
        </MainLayout>
           
       
    </ProtectedRoute>
      
    }/> 
    
    <Route path='/music' element ={
      <ProtectedRoute>
       <> 
       {console.log("Upload Route Song Rendered")}
       <MainLayout>
          <MusicLibrary/>
        </MainLayout>
       </>
      </ProtectedRoute>
    }/>

    <Route path='/upload' element = {
      <ProtectedRoute>
        <MainLayout>
        <UploadSong/>
        </MainLayout>
      </ProtectedRoute>
    }/>
      
    <Route path='/mood-detection' element = {
      <ProtectedRoute>
        <MainLayout>
          <MoodDetection/>
        </MainLayout>
      </ProtectedRoute>
    }/>

    <Route path='/profile' element={
      <ProtectedRoute>
        <MainLayout>
          <h1 className='text-3xl font-bold text-white'>Profile Page</h1>
        </MainLayout>
      </ProtectedRoute>
    }/>
    </Routes>
   
        
    
  )
}

export default AppRoutes