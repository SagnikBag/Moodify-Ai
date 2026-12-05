// import React from 'react'
// import useAuth from '../hooks/useAuth.js';
// import {Navigate} from 'react-router-dom';

// const ProtectedRoute = ({children}) => {

//     const {user, loading} = useAuth();

//     console.log('ProtectedRoute - user:', user);
//     console.log('ProtectedRoute - loading:', loading);

//     if(loading){
//         return <div>Loading...</div>
//     }

//     if(!user){
//         return <Navigate to="/login" replace />
//     }

//   return (
//     <>{children}</>
//   )
// }

// export default ProtectedRoute

import { Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  console.log("User:", user);
  console.log("Loading:", loading);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (user === null) {
    console.log("Redirecting to Login...");
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;