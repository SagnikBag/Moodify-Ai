import React from 'react'
import {Routes, Route,Navigate} from 'react-router-dom';
import Login from '../features/authentication/pages/Login.jsx';
import Register from '../features/authentication/pages/Register.jsx';
import Dashboard from '../features/dashboard/pages/Dashboard.jsx';
import ProtectedRoute from '../features/authentication/components/ProtectedRoute.jsx';
const AppRoutes = () => {
  return (
    <Routes>
        <Route path='/' element={<Navigate to="/register" replace />} />
        <Route path="/login" element={<Login/>}/>
        <Route path="/register" element={<Register/>}/>

        <Route
          path='/dashboard'
          element={
            <ProtectedRoute>
              <Dashboard/>
            </ProtectedRoute>
          }
        />  
          
    </Routes>    
  )
}

export default AppRoutes